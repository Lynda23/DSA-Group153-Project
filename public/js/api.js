import { mockEvents } from './mockData.js';

const delay = (ms = 200) =>
  new Promise((resolve) => setTimeout(resolve, ms));

let bookings = [];

function cheapestPrice(event) {
  const prices = event.tiers.map((tier) => tier.priceCents);
  return prices.length ? Math.min(...prices) : Infinity;
}

function availableSeats(event) {
  return event.tiers.reduce(
    (total, tier) => total + tier.seatsLeft,
    0
  );
}

export async function listEvents(filters = {}) {
  await delay();

  let events = mockEvents.filter(
    (event) => event.status === 'published'
  );

  if (filters.q) {
    const query = filters.q.trim().toLowerCase();

    events = events.filter((event) =>
      [
        event.title,
        event.description,
        event.city,
        event.venue
      ].some((value) => value.toLowerCase().includes(query))
    );
  }

  if (filters.city) {
    events = events.filter(
      (event) =>
        event.city.toLowerCase() === filters.city.trim().toLowerCase()
    );
  }

  if (filters.from) {
    events = events.filter(
      (event) => event.startsAt.slice(0, 10) >= filters.from
    );
  }

  if (filters.to) {
    events = events.filter(
      (event) => event.startsAt.slice(0, 10) <= filters.to
    );
  }

  if (filters.maxPriceCents !== undefined) {
    events = events.filter(
      (event) =>
        cheapestPrice(event) <= Number(filters.maxPriceCents)
    );
  }

  if (filters.onlyAvailable === 'true' || filters.onlyAvailable === true) {
    events = events.filter((event) => availableSeats(event) > 0);
  }

  const sort = filters.sort || 'date';

  if (sort === 'date') {
    events.sort(
      (a, b) =>
        Date.parse(a.startsAt) - Date.parse(b.startsAt) ||
        a.title.localeCompare(b.title)
    );
  } else if (sort === 'price') {
    events.sort(
      (a, b) => cheapestPrice(a) - cheapestPrice(b)
    );
  } else if (sort === 'availability') {
    events.sort(
      (a, b) => availableSeats(b) - availableSeats(a)
    );
  }

  return events;
}

export async function getEvent(eventId) {
  await delay();

  const event = mockEvents.find(
    (item) => item.id === eventId && item.status === 'published'
  );

  return event || null;
}

export async function createBooking({ eventId, tierId, quantity, userId = 'demo-attendee' }) {
  await delay();

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    throw new Error('Choose a quantity between 1 and 10.');
  }

  const event = mockEvents.find((item) => item.id === eventId);

  if (!event) {
    throw new Error('Event not found.');
  }

  const tier = event.tiers.find((item) => item.id === tierId);

  if (!tier) {
    throw new Error('Ticket type not found.');
  }

  if (quantity > tier.seatsLeft) {
    throw new Error('Not enough tickets available.');
  }

  tier.seatsLeft -= quantity;
  tier.sold += quantity;

  const booking = {
    id: crypto.randomUUID(),
    reference: `TKT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    userId,
    eventId,
    tierId,
    quantity,
    amountCents: tier.priceCents * quantity,
    status: 'PENDING',
    createdAt: new Date().toISOString()
  };

  bookings.push(booking);

  return { ...booking };
}

export async function payBooking(reference, paymentToken) {
  await delay();

  const booking = bookings.find(
    (item) => item.reference === reference
  );

  if (!booking) {
    throw new Error('Booking not found.');
  }

  if (booking.status !== 'PENDING') {
    throw new Error('This booking cannot be paid again.');
  }

  if (
    paymentToken === 'decline' ||
    paymentToken === '4000000000000002'
  ) {
    throw new Error('Your card was declined. Please try another card.');
  }

  booking.status = 'PAID';

  return { ...booking };
}
export async function expireBooking(reference) {
  await delay();

  const booking = bookings.find(
    (item) => item.reference === reference
  );

  if (!booking) {
    throw new Error('Booking not found.');
  }

  if (booking.status !== 'PENDING') {
    throw new Error('Only pending bookings can expire.');
  }

  const event = mockEvents.find(
    (item) => item.id === booking.eventId
  );

  const tier = event?.tiers.find(
    (item) => item.id === booking.tierId
  );

  if (!tier) {
    throw new Error('Ticket type not found.');
  }

  tier.seatsLeft += booking.quantity;
  tier.sold -= booking.quantity;
  booking.status = 'EXPIRED';

  return { ...booking };
}