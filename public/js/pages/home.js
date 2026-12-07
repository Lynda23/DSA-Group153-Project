import { listEvents } from '../api.js';
import { createElement, formatPrice, formatDate } from '../ui.js';

const eventsContainer = document.querySelector('#eventsGrid');
const resultsMessage = document.querySelector('#resultsMessage');
const filterForm = document.querySelector('#filterForm');

function createEventCard(event) {
  const card = createElement('article', 'event-card');

  const city = createElement('p', 'event-city', event.city);
  const title = createElement('h2', 'event-title', event.title);
  const description = createElement(
    'p',
    'event-description',
    event.description
  );
  const venue = createElement('p', 'event-venue', event.venue);
  const date = createElement('p', 'event-date', formatDate(event.startsAt));

  const cheapestTicket = Math.min(
    ...event.tiers.map((tier) => tier.priceCents)
  );

  const price = createElement(
    'p',
    'event-price',
    `From ${formatPrice(cheapestTicket)}`
  );

  const seats = event.tiers.reduce(
    (total, tier) => total + tier.seatsLeft,
    0
  );

  const availability = createElement(
    'p',
    seats > 0 ? 'available' : 'sold-out',
    seats > 0 ? `${seats} tickets available` : 'Sold out'
  );

  const link = createElement('a', 'event-link', 'View event');
  link.href = `event.html?id=${encodeURIComponent(event.id)}`;

  card.append(
    city,
    title,
    description,
    venue,
    date,
    price,
    availability,
    link
  );

  return card;
}

async function loadEvents() {
  eventsContainer.replaceChildren();
  resultsMessage.textContent = 'Loading events...';

  const filters = {
    q: document.querySelector('#searchInput').value.trim(),
    city: document.querySelector('#cityFilter').value.trim(),
    from: document.querySelector('#fromDate').value,
    to: document.querySelector('#toDate').value,
    maxPriceCents: document.querySelector('#maxPrice').value
      ? Math.round(Number(document.querySelector('#maxPrice').value) * 100)
      : undefined,
    onlyAvailable: document.querySelector('#onlyAvailable').checked,
    sort: document.querySelector('#sortBy').value
  };

  try {
    const events = await listEvents(filters);

    if (events.length === 0) {
      resultsMessage.textContent = 'No events match your search.';
      return;
    }

    resultsMessage.textContent =
      `${events.length} event${events.length === 1 ? '' : 's'} found.`;

    const cards = events.map(createEventCard);
    eventsContainer.replaceChildren(...cards);
  } catch (error) {
    resultsMessage.textContent =
      error.message || 'Unable to load events. Please try again.';
  }
}

filterForm.addEventListener('submit', (event) => {
  event.preventDefault();
  loadEvents();
});

filterForm.addEventListener('reset', () => {
  setTimeout(loadEvents, 0);
});

loadEvents();