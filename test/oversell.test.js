import test from 'node:test';
import assert from 'node:assert/strict';
import { createDatabase } from '../src/db/connection.js';
import { SQLiteRepository } from '../src/repositories/sqlite.js';
import { BookingService } from '../src/services/bookingService.js';
import { Event } from '../src/domain/event.js';
import { TicketTier } from '../src/domain/ticketTier.js';

test('only one of 50 simultaneous attendees can book the last ticket', async () => {
  const db = createDatabase(':memory:');

  try {
    const repository = new SQLiteRepository(db);
    const bookingService = new BookingService(repository, {});

    const event = new Event({
      organizerId: 'organizer-1',
      title: 'Overselling Test Event',
      description: 'Testing concurrent ticket bookings.',
      city: 'Manchester',
      venue: 'Test Arena',
      startsAt: '2027-06-01T18:00:00.000Z',
      status: 'published'
    });

    const tier = new TicketTier({
      eventId: event.id,
      name: 'General Admission',
      priceInMinorUnits: 5000,
      capacity: 1
    });

    await repository.saveEvent(event);
    await repository.saveTier(tier);

    const attempts = Array.from({ length: 50 }, (_, index) =>
      bookingService.createBooking({
        userId: `attendee-${index + 1}`,
        tierId: tier.id,
        quantity: 1
      })
        .then(() => ({ success: true }))
        .catch((error) => ({ success: false, code: error.code }))
    );

    const results = await Promise.all(attempts);

    const successful = results.filter((result) => result.success);
    const rejected = results.filter((result) => !result.success);

    const inventory = db.prepare(`
      SELECT capacity, sold
      FROM ticket_tiers
      WHERE id = ?
    `).get(tier.id);

    const bookingCount = db.prepare(`
      SELECT COUNT(*) AS count
      FROM bookings
      WHERE ticket_tier_id = ?
    `).get(tier.id).count;

    assert.equal(successful.length, 1);
    assert.equal(rejected.length, 49);
    assert.ok(rejected.every((result) => result.code === 'SOLD_OUT'));
    assert.equal(inventory.sold, 1);
    assert.ok(inventory.sold <= inventory.capacity);
    assert.equal(bookingCount, 1);
  } finally {
    db.close();
  }
});