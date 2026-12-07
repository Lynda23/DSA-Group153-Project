const API_BASE = '/api';
const TOKEN_KEY = 'tickethub_token';
const USER_KEY = 'tickethub_user';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getCurrentUser() {
  const user = localStorage.getItem(USER_KEY);
  return user ? JSON.parse(user) : null;
}

export function isLoggedIn() {
  return Boolean(getToken());
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function apiRequest(path, options = {}) {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error?.message ||
      data.message ||
      `Request failed (${response.status})`
    );
  }

  return data;
}

export async function signup({ email, password }) {
  return apiRequest('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
}

export async function login({ email, password }) {
  const result = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });

  localStorage.setItem(TOKEN_KEY, result.token);
  localStorage.setItem(USER_KEY, JSON.stringify(result.user));

  return result;
}

export async function listEvents(filters = {}) {
  const query = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });

  const suffix = query.toString() ? `?${query}` : '';

  return apiRequest(`/events${suffix}`);
}

export async function getEvent(eventId) {
  try {
    return await apiRequest(`/events/${encodeURIComponent(eventId)}`);
  } catch (error) {
    if (error.message.toLowerCase().includes('not found')) {
      return null;
    }

    throw error;
  }
}

function normalizeBooking(booking) {
  return {
    ...booking,
    userId: booking.userId || booking.attendeeId,
    tierId: booking.tierId || booking.ticketTierId,
    amountCents:
      booking.amountCents ?? booking.totalPriceInMinorUnits
  };
}

export async function createBooking({ eventId, tierId, quantity }) {
  if (!isLoggedIn()) {
    throw new Error('Please log in before booking tickets.');
  }

  const booking = await apiRequest('/bookings', {
    method: 'POST',
    body: JSON.stringify({ eventId, tierId, quantity })
  });

  return normalizeBooking(booking);
}

export async function payBooking(reference, paymentToken) {
  const token =
    paymentToken === '4000000000000002' ||
    paymentToken === 'decline'
      ? 'tok_declined'
      : 'tok_success';

  const booking = await apiRequest(
    `/bookings/${encodeURIComponent(reference)}/pay`,
    {
      method: 'POST',
      body: JSON.stringify({ paymentToken: token })
    }
  );

  return normalizeBooking(booking);
}

export async function listMyBookings() {
  const bookings = await apiRequest('/bookings');

  return bookings.map(normalizeBooking);
}

export async function getMyBooking(reference) {
  const booking = await apiRequest(
    `/bookings/${encodeURIComponent(reference)}`
  );

  return normalizeBooking(booking);
}

export async function createEvent(event) {
  return apiRequest('/events', {
    method: 'POST',
    body: JSON.stringify(event)
  });
}

export async function createTicketTier(eventId, tier) {
  return apiRequest(`/events/${encodeURIComponent(eventId)}/tiers`, {
    method: 'POST',
    body: JSON.stringify(tier)
  });
}

export async function publishEvent(eventId) {
  return apiRequest(`/events/${encodeURIComponent(eventId)}/publish`, {
    method: 'POST',
    body: JSON.stringify({})
  });
}