import { Booking } from '../domain/booking.js';
import { NotFoundError, AlreadyCancelledError } from '../domain/errors.js';
import { BookingStatus } from '../domain/bookingState.js';
import { WaitlistQueue } from '../domain/waitlistQueue.js';

export class BookingService {
  constructor() {
    this.bookings = new Map();
    this.inventories = new Map();
    this.waitlistQueues = new Map();
  }

  createBooking({ attendeeId, event, ticketTierId, quantity }) {
    if (!event) {
      throw new NotFoundError('Event not found.');
    }

    const tier = event.getTicketTier(ticketTierId);

    if (!tier) {
      throw new NotFoundError('Ticket tier not found.');
    }

    const booking = new Booking({
      attendeeId,
      eventId: event.id,
      ticketTierId: tier.id,
      quantity,
      unitPriceInMinorUnits: tier.priceInMinorUnits
    });

    tier.inventory.reserve(quantity);

    this.bookings.set(booking.reference, booking);
    this.inventories.set(booking.reference, tier.inventory);

    return booking;
  }

  findByReference(reference) {
    const booking = this.bookings.get(reference);

    if (!booking) {
      throw new NotFoundError('Booking not found.');
    }

    return booking;
  }

  joinWaitlist({ attendee, event, ticketTierId }) {
    if (!event) {
      throw new NotFoundError('Event not found.');
    }

    const tier = event.getTicketTier(ticketTierId);

    if (!tier) {
      throw new NotFoundError('Ticket tier not found.');
    }

    const key = `${event.id}:${tier.id}`;

    if (!this.waitlistQueues.has(key)) {
      this.waitlistQueues.set(key, new WaitlistQueue());
    }

    const queue = this.waitlistQueues.get(key);

    return {
      position: queue.enqueue(attendee),
      attendee
    };
  }

  getNextWaitlistAttendee(event, ticketTierId) {
    const key = `${event.id}:${ticketTierId}`;
    const queue = this.waitlistQueues.get(key);

    return queue?.peek() ?? null;
  }

  cancelBooking(reference) {
    const booking = this.findByReference(reference);

    if (booking.status === BookingStatus.CANCELLED) {
      throw new AlreadyCancelledError();
    }

    const inventory = this.inventories.get(reference);
    inventory.release(booking.quantity);

    booking.transitionTo(BookingStatus.CANCELLED);

    return booking;
  }
}