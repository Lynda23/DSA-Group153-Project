import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../src/server.js';
import { MemoryRepository } from '../src/repositories/memory.js';
test('REST API supports the complete event booking workflow', async () => {
  let chargeCount = 0;

  const paymentGateway = {
    async charge({ paymentToken }) {
      chargeCount++;

      return {
        success: paymentToken === 'tok_success',
        transactionId: 'test-transaction'
      };
    }
  };

  const repository = new MemoryRepository();
  const tokenSecret = 'test-secret-that-is-at-least-32-characters-long';
  const server = createAppServer({
    repository,
    paymentGateway,
    tokenSecret
  });

  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const request = async (method, path, token, body) => {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });

    return {
      status: response.status,
      data: await response.json()
    };
  };

  const createTestUser = async (email, role = 'ATTENDEE') => {
  const signup = await request(
    'POST',
    '/api/auth/signup',
    null,
    {
      email,
      password: 'Password123!'
    }
  );

  assert.equal(signup.status, 201);

  // Assign privileged roles only through trusted test setup.
  if (role !== 'ATTENDEE') {
    const user = await repository.getUserByEmail(email);
    user.role = role;
    await repository.saveUser(user);
  }

  const login = await request(
    'POST',
    '/api/auth/login',
    null,
    {
      email,
      password: 'Password123!'
    }
  );

  assert.equal(login.status, 200);

  return login.data.token;
};
  try {
    const health = await request('GET', '/health');

    assert.equal(health.status, 200);
    assert.deepEqual(health.data, { status: 'ok' });

const organizerToken = await createTestUser(
  'organizer@test.com',
  'ORGANIZER'
);

const attendee1Token = await createTestUser(
  'attendee1@test.com'
);

const attendee2Token = await createTestUser(
  'attendee2@test.com'
);

    const unauthenticated = await request(
      'POST',
      '/api/events',
      null,
      {
        title: 'Tech Conference',
        city: 'Lagos',
        venue: 'Convention Centre',
        startsAt: '2027-06-15T10:00:00Z'
      }
    );

    assert.equal(unauthenticated.status, 401);
    assert.equal(unauthenticated.data.error.code, 'UNAUTHENTICATED');

    const created = await request('POST', '/api/events', organizerToken, {
      title: 'Tech Conference',
      city: 'Lagos',
      venue: 'Convention Centre',
      startsAt: '2027-06-15T10:00:00Z'
    });

    assert.equal(created.status, 201);

    const eventId = created.data.id;

    const tier = await request(
      'POST',
      `/api/events/${eventId}/tiers`,
      organizerToken,
      {
        name: 'General',
        priceCents: 500000,
        capacity: 3
      }
    );

    assert.equal(tier.status, 201);
    assert.equal(tier.data.inventory.availableSeats, 3);

    const published = await request(
      'POST',
      `/api/events/${eventId}/publish`,
      organizerToken
    );

    assert.equal(published.status, 200);
    assert.equal(published.data.status, 'published');

    const events = await request('GET', '/api/events');

    assert.equal(events.status, 200);
    assert.equal(events.data.length, 1);

    const booking = await request('POST', '/api/bookings', attendee1Token, {
      tierId: tier.data.id,
      quantity: 2
    });

    assert.equal(booking.status, 201);
    assert.equal(booking.data.status, 'PENDING');
    assert.equal(booking.data.totalPriceInMinorUnits, 1000000);

    const declined = await request(
      'POST',
      `/api/bookings/${booking.data.reference}/pay`,
      attendee1Token,
      { paymentToken: 'tok_declined' }
    );

    assert.equal(declined.status, 402);
    assert.equal(declined.data.error.code, 'PAYMENT_DECLINED');

    const pending = await request(
      'GET',
      `/api/bookings/${booking.data.reference}`,
      attendee1Token
    );

    assert.equal(pending.data.status, 'PENDING');

    const paid = await request(
      'POST',
      `/api/bookings/${booking.data.reference}/pay`,
      attendee1Token,
      { paymentToken: 'tok_success' }
    );

    assert.equal(paid.status, 200);
    assert.equal(paid.data.status, 'PAID');

    const repeatedPayment = await request(
      'POST',
      `/api/bookings/${booking.data.reference}/pay`,
      attendee1Token,
      { paymentToken: 'tok_success' }
    );

    assert.equal(repeatedPayment.status, 409);
    assert.equal(repeatedPayment.data.error.code, 'INVALID_TRANSITION');
    assert.equal(chargeCount, 2);

    const cancelledBooking = await request(
      'POST',
      '/api/bookings',
      attendee2Token,
      {
        tierId: tier.data.id,
        quantity: 1
      }
    );

    assert.equal(cancelledBooking.status, 201);

    const cancelled = await request(
      'POST',
      `/api/bookings/${cancelledBooking.data.reference}/cancel`,
      attendee2Token
    );

    assert.equal(cancelled.status, 200);
    assert.equal(cancelled.data.status, 'CANCELLED');

    const finalEvent = await request(
      'GET',
      `/api/events/${eventId}`
    );

    assert.equal(finalEvent.data.tiers[0].seatsLeft, 1);

    const forbidden = await request(
      'GET',
      `/api/bookings/${booking.data.reference}`,
      attendee2Token
    );

    assert.equal(forbidden.status, 403);
    assert.equal(forbidden.data.error.code, 'FORBIDDEN');
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});