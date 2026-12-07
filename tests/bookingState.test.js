import test from 'node:test';
import assert from 'node:assert/strict';
import { Booking } from '../src/domain/booking.js';
import { BookingStatus, canTransition } from '../src/domain/bookingState.js';

test('allows a confirmed booking to be cancelled', () => {
  assert.equal(
    canTransition(BookingStatus.CONFIRMED, BookingStatus.CANCELLED),
    true
  );
});

test('rejects cancellation of an already cancelled booking', () => {
  assert.equal(
    canTransition(BookingStatus.CANCELLED, BookingStatus.CANCELLED),
    false
  );
});

test('allows a pending booking to be confirmed', () => {
  assert.equal(
    canTransition(BookingStatus.PENDING, BookingStatus.CONFIRMED),
    true
  );
});

test('rejects invalid booking transitions', () => {
  assert.equal(
    canTransition(BookingStatus.CANCELLED, BookingStatus.CONFIRMED),
    false
  );
});

test('Booking transitionTo updates the status', () => {
  const booking = new Booking({
    attendeeId: 'attendee-1',
    eventId: 'event-1',
    ticketTierId: 'tier-1',
    quantity: 1,
    unitPriceInMinorUnits: 5000
  });

  booking.transitionTo(BookingStatus.CANCELLED);

  assert.equal(booking.status, BookingStatus.CANCELLED);
});

test('Booking rejects invalid transitions', () => {
  const booking = new Booking({
    attendeeId: 'attendee-1',
    eventId: 'event-1',
    ticketTierId: 'tier-1',
    quantity: 1,
    unitPriceInMinorUnits: 5000
  });

  assert.throws(
    () => booking.transitionTo(BookingStatus.CONFIRMED),
    /Cannot change booking status/
  );
});