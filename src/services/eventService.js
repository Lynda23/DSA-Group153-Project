import { Event } from '../domain/event.js';
import { TicketTier } from '../domain/ticketTier.js';
import {
  NotFoundError,
  ValidationError,
  InvalidStateError,
  ForbiddenError,
} from '../domain/errors.js';
import {
  searchEvents,
  sortEventsByDate,
  sortEventsByTitle
} from '../domain/eventQueries.js';

export class EventService {
  constructor(repository) {
    this.repository = repository;
  }

  async createEvent({ organizerId, title, city, venue, startsAt }) {
    if (
      typeof organizerId !== 'string' || !organizerId.trim() ||
      typeof title !== 'string' || !title.trim() ||
      typeof city !== 'string' || !city.trim() ||
      typeof venue !== 'string' || !venue.trim() ||
      !Number.isFinite(Date.parse(startsAt))
    ) {
      throw new ValidationError('Valid organizer, title, city, venue and start date are required.');
    }

    const event = new Event({
      organizerId,
      title,
      city,
      venue,
      startsAt
    });

    return this.repository.saveEvent(event);
  }

  async addTicketTier(eventId, organizerId, { name, priceCents, capacity }) {
    const event = await this.repository.getEvent(eventId);

    if (!event) {
      throw new NotFoundError('Event not found.');
    }

    if (event.organizerId !== organizerId) {
      throw new InvalidStateError('You cannot add ticket tiers to another organizer’s event.');
    }

    if (event.status !== 'draft') {
      throw new InvalidStateError('Ticket tiers can only be added to draft events.');
    }

    if (
      typeof name !== 'string' || !name.trim() ||
      !Number.isSafeInteger(priceCents) || priceCents < 0 ||
      !Number.isInteger(capacity) || capacity < 1
    ) {
      throw new ValidationError('Provide a valid tier name, price and capacity.');
    }

    const tier = new TicketTier({
      eventId,
      name,
      priceInMinorUnits: priceCents,
      capacity
    });

    event.addTicketTier(tier);
    await this.repository.saveTier(tier);

    return tier;
  }

  async publishEvent(eventId, organizerId) {
    const event = await this.repository.getEvent(eventId);

    if (!event) {
      throw new NotFoundError('Event not found.');
    }
    if (event.organizerId !== organizerId) {
  throw new ForbiddenError(
    'You cannot add tiers to another organizer’s event.'
    );
    }

    if (event.organizerId !== organizerId) {
      throw new InvalidStateError('You cannot publish another organizer’s event.');
    }

    if (event.status !== 'draft' || event.ticketTiers.size === 0) {
      throw new InvalidStateError('A draft event must have at least one ticket tier before publishing.');
    }

    event.status = 'published';
    return this.repository.saveEvent(event);
  }

  async unpublishEvent(eventId, organizerId) {
    const event = await this.repository.getEvent(eventId);

    if (!event) {
      throw new NotFoundError('Event not found.');
    }

    if (event.organizerId !== organizerId) {
      throw new InvalidStateError('You cannot unpublish another organizer’s event.');
    }

    if (event.status !== 'published') {
      throw new InvalidStateError('Only published events can be unpublished.');
    }

    event.status = 'draft';
    return this.repository.saveEvent(event);
  }

  async getEvent(eventId) {
    const event = await this.repository.getEvent(eventId);

    if (!event || event.status !== 'published') {
      throw new NotFoundError('Published event not found.');
    }

    return event;
  }

  async listEvents(filters = {}) {
    let events = (await this.repository.listEvents())
      .filter((event) => event.status === 'published');

    if (filters.q !== undefined) {
      if (typeof filters.q !== 'string') {
        throw new ValidationError('Search query must be text.');
      }

      events = searchEvents(events, filters.q);
    }

    if (filters.city !== undefined) {
      if (typeof filters.city !== 'string') {
        throw new ValidationError('City must be text.');
      }

      events = events.filter(
        (event) => event.city.toLowerCase() === filters.city.trim().toLowerCase()
      );
    }

    const from = this.parseDateFilter(filters.from, 'from');
    const to = this.parseDateFilter(filters.to, 'to');

    if (from && to && from > to) {
      throw new ValidationError('The start date cannot be after the end date.');
    }

    if (from || to) {
      events = events.filter((event) => {
        const date = Date.parse(event.startsAt);
        return (!from || date >= from) && (!to || date <= to);
      });
    }

    if (filters.maxPriceCents !== undefined) {
      const maxPrice = Number(filters.maxPriceCents);

      if (!Number.isSafeInteger(maxPrice) || maxPrice < 0) {
        throw new ValidationError('Maximum price must be a non-negative whole number.');
      }

      events = events.filter((event) => {
        const prices = event.getAllTicketTiers()
          .map((tier) => tier.priceInMinorUnits);

        return prices.length > 0 && Math.min(...prices) <= maxPrice;
      });
    }

    if (filters.onlyAvailable === 'true') {
      events = events.filter((event) =>
        event.getAllTicketTiers().some(
          (tier) => tier.inventory.availableSeats > 0
        )
      );
    } else if (
      filters.onlyAvailable !== undefined &&
      filters.onlyAvailable !== 'false'
    ) {
      throw new ValidationError('onlyAvailable must be true or false.');
    }

    const sort = filters.sort ?? 'date';

    if (sort === 'date') {
      events = sortEventsByDate(events);
      return events.sort(
        (a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt) ||
          a.title.localeCompare(b.title)
      );
    }

    if (sort === 'price') {
      return events.sort((a, b) => this.cheapestPrice(a) - this.cheapestPrice(b));
    }

    if (sort === 'availability') {
      return events.sort((a, b) => this.availableSeats(b) - this.availableSeats(a));
    }

    throw new ValidationError('Unknown event sorting option.');
  }

  parseDateFilter(value, field) {
    if (value === undefined) return null;

    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      throw new ValidationError(`${field} must use YYYY-MM-DD format.`);
    }

    const timestamp = Date.parse(`${value}T00:00:00.000Z`);

    if (
      !Number.isFinite(timestamp) ||
      new Date(timestamp).toISOString().slice(0, 10) !== value
    ) {
      throw new ValidationError(`${field} is not a valid date.`);
    }

    return field === 'to'
      ? timestamp + 86_400_000 - 1
      : timestamp;
  }

  cheapestPrice(event) {
    const prices = event.getAllTicketTiers()
      .map((tier) => tier.priceInMinorUnits);

    return prices.length ? Math.min(...prices) : Infinity;
  }

  availableSeats(event) {
    return event.getAllTicketTiers().reduce(
      (total, tier) => total + tier.inventory.availableSeats,
      0
    );
  }
}