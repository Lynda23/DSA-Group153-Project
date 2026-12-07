import {
  NotFoundError,
  UnauthenticatedError,
  ForbiddenError,
} from '../domain/errors.js';

function requireUser(headers, authService) {
  const authorization = headers.authorization;

  if (
    typeof authorization !== 'string' ||
    !authorization.startsWith('Bearer ')
  ) {
    throw new UnauthenticatedError();
  }

  return authService.verifyToken(authorization.slice(7));
}

function requireRole(user, ...allowedRoles) {
  if (!allowedRoles.includes(user.role)) {
    throw new ForbiddenError('You do not have permission to perform this action.');
  }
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
  authService,
  eventService,
  bookingService
}) {
  const path = url.pathname;

    if (method === 'POST' && path === '/api/auth/signup') {
    const user = await authService.signup(body);

    return {
      statusCode: 201,
      body: user
    };
  }

  if (method === 'POST' && path === '/api/auth/login') {
    const result = await authService.login(body);

    return {
      statusCode: 200,
      body: result
    };
  }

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
  const user = requireUser(headers, authService);
  requireRole(user, 'ORGANIZER');
  const organizerId = user.sub;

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
  const user = requireUser(headers, authService);
  requireRole(user, 'ORGANIZER');

  const organizerId = user.sub;
  const [, eventId] = tierMatch;

  const tier = await eventService.addTicketTier(
    eventId,
    organizerId,
    body
  );

  return { statusCode: 201, body: tier };
}

  const publishMatch = path.match(
    /^\/api\/events\/([^/]+)\/(publish|unpublish)$/
  );

  if (method === 'POST' && publishMatch) {
  const user = requireUser(headers, authService);
  requireRole(user, 'ORGANIZER');

  const organizerId = user.sub;
  const [, eventId, action] = publishMatch;

  const event = action === 'publish'
    ? await eventService.publishEvent(eventId, organizerId)
    : await eventService.unpublishEvent(eventId, organizerId);

  return { statusCode: 200, body: event };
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
    const user = requireUser(headers, authService);
    requireRole(user, 'ATTENDEE');

    const userId = user.sub;

    const booking = await bookingService.createBooking({
      ...body,
      userId
    });

    return { statusCode: 201, body: booking };
  }

  if (method === 'GET' && path === '/api/bookings') {
  const user = requireUser(headers, authService);
  requireRole(user, 'ATTENDEE');

  const bookings = await bookingService.listBookingsForUser(user.sub);

  return { statusCode: 200, body: bookings };
}
  const bookingMatch = path.match(
    /^\/api\/bookings\/([^/]+)(?:\/(pay|cancel))?$/
  );

  if (bookingMatch) {
  const [, reference, action] = bookingMatch;
  const user = requireUser(headers, authService);
  requireRole(user, 'ATTENDEE');

  const userId = user.sub;

  if (method === 'GET' && !action) {
    const booking = await bookingService.getBooking(reference, userId);
    return { statusCode: 200, body: booking };
  }

  if (method === 'POST' && action === 'pay') {
  const booking = await bookingService.payBooking(
    reference,
    userId,
    body.paymentToken
  );

  return { statusCode: 200, body: booking };
}

  if (method === 'POST' && action === 'cancel') {
    const booking = await bookingService.cancelBooking(reference, userId);
    return { statusCode: 200, body: booking };
  }
  }

  throw new NotFoundError('API endpoint not found.');
}