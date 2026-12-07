import { createId, createReferenceCode } from './ids.js';
import { BookingStatus, canTransition } from './bookingState.js';
import { InvalidBookingError } from './errors.js';

export class Booking {
  constructor({
    id = createId(),
    reference = createReferenceCode(),
    attendeeId,
    eventId,
    ticketTierId,
    quantity,
    unitPriceInMinorUnits,
    status = BookingStatus.CONFIRMED
  }) {
    if (typeof attendeeId !== 'string' || !attendeeId.trim()) {
      throw new TypeError('Attendee ID is required.');
    }

    if (typeof eventId !== 'string' || !eventId.trim()) {
      throw new TypeError('Event ID is required.');
    }

    if (typeof ticketTierId !== 'string' || !ticketTierId.trim()) {
      throw new TypeError('Ticket tier ID is required.');
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new TypeError('Booking quantity must be a positive integer.');
    }

    if (
      !Number.isSafeInteger(unitPriceInMinorUnits) ||
      unitPriceInMinorUnits < 0
    ) {
      throw new TypeError('Ticket price must be a non-negative integer.');
    }

    if (!Object.values(BookingStatus).includes(status)) {
      throw new InvalidBookingError('Invalid booking status.');
    }

    const totalPriceInMinorUnits = quantity * unitPriceInMinorUnits;

    if (!Number.isSafeInteger(totalPriceInMinorUnits)) {
      throw new RangeError('Booking total exceeds the safe integer limit.');
    }

    this.id = id;
    this.reference = reference;
    this.attendeeId = attendeeId;
    this.eventId = eventId;
    this.ticketTierId = ticketTierId;
    this.quantity = quantity;
    this.unitPriceInMinorUnits = unitPriceInMinorUnits;
    this.totalPriceInMinorUnits = totalPriceInMinorUnits;
    this.status = status;
    this.createdAt = new Date().toISOString();
  }

  transitionTo(nextStatus) {
    if (!canTransition(this.status, nextStatus)) {
      throw new InvalidBookingError(
        `Cannot change booking status from ${this.status} to ${nextStatus}.`
      );
    }

    this.status = nextStatus;
    return this;
  }
}