import { SoldOutError, InvalidBookingError } from './errors.js';

export class TicketInventory {
  constructor(totalSeats) {
    if (!Number.isInteger(totalSeats) || totalSeats < 0) {
      throw new InvalidBookingError(
        'Total seats must be a non-negative integer.'
      );
    }

    this.totalSeats = totalSeats;
    this.availableSeats = totalSeats;
    this.bookedSeats = 0;
  }

  reserve(quantity) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new InvalidBookingError(
        'Booking quantity must be a positive integer.'
      );
    }

    if (quantity > this.availableSeats) {
      throw new SoldOutError(
        `Only ${this.availableSeats} ticket(s) remain available.`
      );
    }

    this.availableSeats -= quantity;
    this.bookedSeats += quantity;

    return {
      reserved: quantity,
      availableSeats: this.availableSeats,
      bookedSeats: this.bookedSeats
    };
  }

  release(quantity) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new InvalidBookingError(
        'Release quantity must be a positive integer.'
      );
    }

    if (quantity > this.bookedSeats) {
      throw new InvalidBookingError(
        'Cannot release more tickets than have been booked.'
      );
    }

    this.bookedSeats -= quantity;
    this.availableSeats += quantity;

    return {
      released: quantity,
      availableSeats: this.availableSeats,
      bookedSeats: this.bookedSeats
    };
  }

  getAvailability() {
    return {
      totalSeats: this.totalSeats,
      availableSeats: this.availableSeats,
      bookedSeats: this.bookedSeats
    };
  }
}