import { Event } from '../src/domain/event.js';
import { TicketTier } from '../src/domain/ticketTier.js';
import { BookingService } from '../src/services/bookingService.js';

const bookingService = new BookingService();

// Create an event with three available tickets.
const regularTier = new TicketTier({
  name: 'Regular',
  priceInMinorUnits: 500000,
  capacity: 3
});

const event = new Event({
  title: 'Tech Innovation Conference',
  description: 'A conference exploring technology and innovation.',
  venue: 'Lagos Conference Centre',
  startsAt: '2027-03-15T09:00:00Z',
  ticketTiers: [regularTier]
});

console.log('\n=== EVENT TICKET BOOKING DEMO ===');
console.log(`Event: ${event.title}`);
console.log(`Ticket tier: ${regularTier.name}`);
console.log(`Initial availability: ${regularTier.inventory.availableSeats}`);

// Ada successfully books two tickets.
console.log('\n1. Ada books two tickets');

const adaBooking = bookingService.createBooking({
  attendeeId: 'ATT-001',
  event,
  ticketTierId: regularTier.id,
  quantity: 2
});

console.log(`Booking reference: ${adaBooking.reference}`);
console.log(`Tickets booked: ${adaBooking.quantity}`);
console.log(`Tickets remaining: ${regularTier.inventory.availableSeats}`);

// Bayo requests two tickets when only one remains.
console.log('\n2. Bayo requests two tickets');

try {
  bookingService.createBooking({
    attendeeId: 'ATT-002',
    event,
    ticketTierId: regularTier.id,
    quantity: 2
  });
} catch (error) {
  console.log(`Booking rejected: ${error.code}`);
  console.log(error.message);
}

// Chika books the final available ticket.
console.log('\n3. Chika books the final ticket');

const chikaBooking = bookingService.createBooking({
  attendeeId: 'ATT-003',
  event,
  ticketTierId: regularTier.id,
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

// Find Ada's booking using its reference.
console.log('\n5. Find Ada’s booking by reference');

const foundBooking = bookingService.findByReference(adaBooking.reference);

console.log(`Reference searched: ${adaBooking.reference}`);
console.log(`Booking belongs to attendee: ${foundBooking.attendeeId}`);

// Ada cancels her booking.
console.log('\n6. Ada cancels her booking');

bookingService.cancelBooking(adaBooking.reference);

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