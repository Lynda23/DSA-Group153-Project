import {
  NotFoundError,
  UnauthenticatedError
} from '../domain/errors.js';

function requireUserId(headers) {
  const userId = headers['x-user-id'];

  if (typeof userId !== 'string' || !userId.trim()) {
    throw new UnauthenticatedError();
  }

  return userId.trim();
}

function serializeTier(tier) {
  return {
    id: tier.id,
    eventId: tier.eventId,
    name: tier.name,
    priceCents: tier.priceInMinorUnits,
    capacity: tier.inventory.totalSeats,
    sold: tier.inventory.bookedSeats,
    seatsLeft: tier.inventory.availableSeats
  };
}

function serializeEvent(event) {
  return {
    id: event.id,
    organizerId: event.organizerId,
    title: event.title,
    description: event.description,
    city: event.city,
    venue: event.venue,
    startsAt: event.startsAt,
    status: event.status,
    tiers: event.getAllTicketTiers().map(serializeTier)
  };
}

function serializeBooking(booking) {
  return {
    id: booking.id,
    reference: booking.reference,
    userId: booking.attendeeId,
    eventId: booking.eventId,
    tierId: booking.ticketTierId,
    quantity: booking.quantity,
    amountCents: booking.totalPriceInMinorUnits,
    status: booking.status,
    createdAt: booking.createdAt
  };
}

export async function handleApiRequest({
  method,
  url,
  headers,
  body,
  eventService,
  bookingService
}) {
  const path = url.pathname;

  if (method === 'GET' && path === '/api/events') {
    const events = await eventService.listEvents(
      Object.fromEntries(url.searchParams)
    );

    return {
      statusCode: 200,
      body: events.map(serializeEvent)
    };
  }

  if (method === 'POST' && path === '/api/events') {
    const organizerId = requireUserId(headers);

    const event = await eventService.createEvent({
    ...body,
    organizerId
    });

    return {
      statusCode: 201,
      body: serializeEvent(event)
    };
  }

  const tierMatch = path.match(/^\/api\/events\/([^/]+)\/tiers$/);

  if (method === 'POST' && tierMatch) {
  const organizerId = requireUserId(headers);

  const tier = await eventService.addTicketTier(
    tierMatch[1],
    organizerId,
    body
  );

    return {
      statusCode: 201,
      body: serializeTier(tier)
    };
  }

  const publishMatch = path.match(
    /^\/api\/events\/([^/]+)\/(publish|unpublish)$/
  );

  if (method === 'POST' && publishMatch) {
    const organizerId = requireUserId(headers);
    const [, eventId, action] = publishMatch;

    const event = action === 'publish'
      ? await eventService.publishEvent(eventId, organizerId)
      : await eventService.unpublishEvent(eventId, organizerId);

    return {
      statusCode: 200,
      body: serializeEvent(event)
    };
  }

  const eventMatch = path.match(/^\/api\/events\/([^/]+)$/);

  if (method === 'GET' && eventMatch) {
    const event = await eventService.getEvent(eventMatch[1]);

    return {
      statusCode: 200,
      body: serializeEvent(event)
    };
  }

  if (method === 'POST' && path === '/api/bookings') {
    const userId = requireUserId(headers);

    const booking = await bookingService.createBooking({
      ...body,
      userId
    });

    return {
      statusCode: 201,
      body: serializeBooking(booking)
    };
  }

  const bookingMatch = path.match(
    /^\/api\/bookings\/([^/]+)(?:\/(pay|cancel))?$/
  );

  if (bookingMatch) {
    const [, reference, action] = bookingMatch;
    const userId = requireUserId(headers);

    if (method === 'GET' && !action) {
      const booking = await bookingService.getBooking(reference, userId);

      return {
        statusCode: 200,
        body: serializeBooking(booking)
      };
    }

    if (method === 'POST' && action === 'pay') {
      const booking = await bookingService.payBooking(
        reference,
        userId,
        body.paymentToken
      );

      return {
        statusCode: 200,
        body: serializeBooking(booking)
      };
    }

    if (method === 'POST' && action === 'cancel') {
      const booking = await bookingService.cancelBooking(
        reference,
        userId
      );

      return {
        statusCode: 200,
        body: serializeBooking(booking)
      };
    }
  }

  throw new NotFoundError('API endpoint not found.');
}