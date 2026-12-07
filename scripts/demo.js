import { Event } from '../src/domain/event.js';
import { TicketTier } from '../src/domain/ticketTier.js';
import { BookingService } from '../src/services/bookingService.js';
import { MemoryRepository } from '../src/repositories/memory.js';
import { MockPaymentGateway } from '../src/lib/mockPaymentGateway.js';

async function runDemo() {
  const repository = new MemoryRepository();
  const paymentGateway = new MockPaymentGateway();

  const bookingService = new BookingService(
    repository,
    paymentGateway
  );

  // Create an event.
  const event = new Event({
    title: 'Tech Innovation Conference',
    description: 'A conference exploring technology and innovation.',
    city: 'Lagos',
    venue: 'Lagos Conference Centre',
    startsAt: '2027-03-15T09:00:00Z',
    status: 'published'
  });

  // Create a ticket tier.
  const regularTier = new TicketTier({
    eventId: event.id,
    name: 'Regular',
    priceInMinorUnits: 500000,
    capacity: 3
  });

  event.addTicketTier(regularTier);

  await repository.saveEvent(event);
  await repository.saveTier(regularTier);

  console.log('\n=== EVENT TICKET BOOKING DEMO ===');
  console.log(`Event: ${event.title}`);
  console.log(`Ticket tier: ${regularTier.name}`);
  console.log(`Initial availability: ${regularTier.inventory.availableSeats}`);

  // Ada books two tickets.
  console.log('\n1. Ada books two tickets');

  const adaBooking = await bookingService.createBooking({
    userId: 'ATT-001',
    tierId: regularTier.id,
    quantity: 2
  });

  console.log(`Booking reference: ${adaBooking.reference}`);
  console.log(`Tickets booked: ${adaBooking.quantity}`);
  console.log(`Tickets remaining: ${regularTier.inventory.availableSeats}`);

  // Bayo requests two tickets when only one remains.
  console.log('\n2. Bayo requests two tickets');

  try {
    await bookingService.createBooking({
      userId: 'ATT-002',
      tierId: regularTier.id,
      quantity: 2
    });
  } catch (error) {
    console.log(`Booking rejected: ${error.code}`);
    console.log(error.message);
  }

  // Chika books the final available ticket.
  console.log('\n3. Chika books the final ticket');

  const chikaBooking = await bookingService.createBooking({
    userId: 'ATT-003',
    tierId: regularTier.id,
    quantity: 1
  });

  console.log(`Booking reference: ${chikaBooking.reference}`);
  console.log(`Tickets remaining: ${regularTier.inventory.availableSeats}`);

  // Bayo and Dara join the waitlist.
  console.log('\n4. Two attendees join the waitlist');

  const bayo = { id: 'ATT-002', name: 'Bayo' };
  const dara = { id: 'ATT-004', name: 'Dara' };

  console.log(
    `Bayo's position: ${bookingService.joinWaitlist({
      attendee: bayo,
      event,
      ticketTierId: regularTier.id
    }).position}`
  );

  console.log(
    `Dara's position: ${bookingService.joinWaitlist({
      attendee: dara,
      event,
      ticketTierId: regularTier.id
    }).position}`
  );

  // Find Ada's booking by reference.
  console.log('\n5. Find Ada’s booking by reference');

  const foundBooking = await bookingService.findByReference(
    adaBooking.reference
  );

  console.log(`Reference searched: ${adaBooking.reference}`);
  console.log(`Booking belongs to attendee: ${foundBooking.attendeeId}`);

  // Ada cancels her booking.
  console.log('\n6. Ada cancels her booking');

  await bookingService.cancelBooking(
    adaBooking.reference,
    'ATT-001'
  );

  console.log(`Booking status: ${adaBooking.status}`);
  console.log(`Tickets now available: ${regularTier.inventory.availableSeats}`);

  // Identify the next person in the waitlist.
  console.log('\n7. Identify the next waitlisted attendee');

  const nextAttendee = bookingService.getNextWaitlistAttendee(
    event,
    regularTier.id
  );

  console.log(`Next attendee: ${nextAttendee.name}`);

  console.log('\n=== DEMO COMPLETED ===');
}

runDemo().catch((error) => {
  console.error('Demo failed:', error);
  process.exitCode = 1;
});