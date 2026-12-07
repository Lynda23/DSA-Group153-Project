import { createDatabase } from '../src/db/connection.js';
import { SQLiteRepository } from '../src/repositories/sqlite.js';
import { Event } from '../src/domain/event.js';
import { TicketTier } from '../src/domain/ticketTier.js';

const db = createDatabase();
const repository = new SQLiteRepository(db);

try {
  const eventId = 'seed-event-001';
  const tierId = 'seed-tier-001';

  let event = await repository.getEvent(eventId);

  if (!event) {
    event = new Event({
      id: eventId,
      organizerId: 'organizer-001',
      title: 'Manchester Tech Conference',
      description: 'A sample event for testing the ticket booking platform.',
      city: 'Manchester',
      venue: 'Manchester Central',
      startsAt: '2027-06-15T10:00:00.000Z',
      status: 'published'
    });

    await repository.saveEvent(event);
  }

  let tier = await repository.getTier(tierId);

  if (!tier) {
    tier = new TicketTier({
      id: tierId,
      eventId,
      name: 'General Admission',
      priceInMinorUnits: 5000,
      capacity: 100
    });

    await repository.saveTier(tier);
  }

  console.log('Database seeded successfully.');
  console.log(`Event: ${event.title}`);
  console.log(`Ticket tier: ${tier.name}`);
  console.log(`Capacity: ${tier.inventory.totalSeats}`);
} finally {
  db.close();
}