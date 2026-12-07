import { Booking } from '../domain/booking.js';
import { BookingStatus, canTransition } from '../domain/bookingState.js';
import { WaitlistQueue } from '../domain/waitlistQueue.js';
import {
  NotFoundError,
  ValidationError,
  SoldOutError,
  ForbiddenError,
  InvalidStateError,
  InvalidTransitionError,
  PaymentDeclinedError
} from '../domain/errors.js';

export class BookingService {
  constructor(repository, paymentGateway) {
    this.repository = repository;
    this.paymentGateway = paymentGateway;
    this.waitlistQueues = new Map();
  }

  async createBooking({ userId, tierId, quantity }) {
    if (typeof userId !== 'string' || !userId.trim()) {
      throw new ValidationError('User ID is required.');
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      throw new ValidationError('Booking quantity must be between 1 and 10.');
    }

    const tier = await this.repository.getTier(tierId);

    if (!tier) {
      throw new NotFoundError('Ticket tier not found.');
    }

    const event = await this.repository.getEvent(tier.eventId);

    if (!event || event.status !== 'published') {
      throw new NotFoundError('Published event not found.');
    }

    if (quantity > tier.inventory.availableSeats) {
      throw new SoldOutError(
        `Only ${tier.inventory.availableSeats} ticket(s) left in ${tier.name}.`
      );
    }

    const booking = new Booking({
      attendeeId: userId,
      eventId: event.id,
      ticketTierId: tier.id,
      quantity,
      unitPriceInMinorUnits: tier.priceInMinorUnits,
      status: BookingStatus.PENDING
    });

    tier.inventory.reserve(quantity);

    await this.repository.saveBooking(booking);

    return booking;
  }

  async findByReference(reference) {
    const booking = await this.repository.getBookingByReference(reference);

    if (!booking) {
      throw new NotFoundError('Booking not found.');
    }

    return booking;
  }

  async getBooking(reference, userId) {
    const booking = await this.findByReference(reference);

    if (booking.attendeeId !== userId) {
      throw new ForbiddenError('You cannot view another user’s booking.');
    }

    return booking;
  }

  async listBookingsForUser(userId) {
    return this.repository.listBookingsForUser(userId);
  }

  async payBooking(reference, userId, paymentToken) {
    const booking = await this.findByReference(reference);

    if (booking.attendeeId !== userId) {
      throw new ForbiddenError('You cannot pay for another user’s booking.');
    }

    if (!canTransition(booking.status, BookingStatus.PAID)) {
      throw new InvalidTransitionError(
        `Cannot pay for a booking with status ${booking.status}.`
      );
    }

    const result = await this.paymentGateway.charge({
      paymentToken,
      amountCents: booking.totalPriceInMinorUnits,
      reference: booking.reference
    });

    if (!result.success) {
      throw new PaymentDeclinedError();
    }

    booking.transitionTo(BookingStatus.PAID);
    await this.repository.saveBooking(booking);
    return booking;
  }

  async cancelBooking(reference, userId) {
    const booking = await this.findByReference(reference);

    if (booking.attendeeId !== userId) {
      throw new ForbiddenError('You cannot cancel another user’s booking.');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new InvalidStateError(
        'Only unpaid pending bookings can be cancelled.'
      );
    }

    const tier = await this.repository.getTier(booking.ticketTierId);

    if (!tier) {
      throw new NotFoundError('Ticket tier not found.');
    }

    if (!canTransition(booking.status, BookingStatus.CANCELLED)) {
      throw new InvalidTransitionError('This booking cannot be cancelled.');
    }

    tier.inventory.release(booking.quantity);
    booking.transitionTo(BookingStatus.CANCELLED);

    await this.repository.saveTier(tier);
    await this.repository.saveBooking(booking);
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
}