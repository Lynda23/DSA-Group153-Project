import { createId } from './ids.js';

export class Event {
  constructor({
    id = createId(),
    organizerId = null,
    title,
    description = '',
    city = '',
    venue,
    startsAt,
    status = 'draft',
    ticketTiers = []
  }) {
    if (typeof title !== 'string' || !title.trim()) {
      throw new TypeError('Event title is required.');
    }

    if (typeof venue !== 'string' || !venue.trim()) {
      throw new TypeError('Event venue is required.');
    }

    if (typeof city !== 'string') {
      throw new TypeError('Event city must be a string.');
    }

    if (!Number.isFinite(Date.parse(startsAt))) {
      throw new TypeError('A valid event start date is required.');
    }

    if (!Array.isArray(ticketTiers)) {
      throw new TypeError('Ticket tiers must be provided as an array.');
    }

    if (!['draft', 'published'].includes(status)) {
      throw new TypeError('Invalid event status.');
    }

    this.id = id;
    this.organizerId = organizerId;
    this.title = title.trim();
    this.description = description;
    this.city = city.trim();
    this.venue = venue.trim();
    this.startsAt = new Date(startsAt).toISOString();
    this.status = status;
    this.ticketTiers = new Map();

    for (const tier of ticketTiers) {
      this.addTicketTier(tier);
    }
  }

  addTicketTier(tier) {
    if (!tier?.id || this.ticketTiers.has(tier.id)) {
      throw new TypeError('A valid, unique ticket tier is required.');
    }

    this.ticketTiers.set(tier.id, tier);
    return tier;
  }

  getTicketTier(tierId) {
    return this.ticketTiers.get(tierId) ?? null;
  }

  getAllTicketTiers() {
    return [...this.ticketTiers.values()];
  }
}