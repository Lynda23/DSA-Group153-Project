import {
  listMyBookings,
  getEvent,
  isLoggedIn,
  logout
} from '../api.js';

const ticketsContainer = document.querySelector('#ticketsContainer');
const accountLink = document.querySelector('#accountLink');

function formatMoney(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN'
  }).format((amount || 0) / 100);
}

async function loadTickets() {
  if (!isLoggedIn()) {
    window.location.href = 'login.html?redirect=' +
      encodeURIComponent(window.location.href);
    return;
  }

  accountLink.textContent = 'Log out';

  accountLink.addEventListener('click', (event) => {
    event.preventDefault();
    logout();
    window.location.href = 'index.html';
  });

  try {
    const bookings = await listMyBookings();

    if (bookings.length === 0) {
      ticketsContainer.innerHTML = `
        <p>You haven't booked any tickets yet.</p>
        <a href="index.html" class="primary-button">Explore events</a>
      `;
      return;
    }

    const tickets = await Promise.all(
      bookings.map(async (booking) => {
        const event = await getEvent(booking.eventId).catch(() => null);
        return { booking, event };
      })
    );

    ticketsContainer.innerHTML = tickets.map(({ booking, event }) => `
      <article class="event-card">
        <h2>${event?.title || 'Event'}</h2>
        <p><strong>Reference:</strong> ${booking.reference}</p>
        <p><strong>Event ID:</strong> ${booking.eventId}</p>
        <p><strong>Quantity:</strong> ${booking.quantity}</p>
        <p><strong>Total:</strong> ${formatMoney(booking.amountCents)}</p>
        <p><strong>Status:</strong> ${booking.status}</p>
      </article>
    `).join('');
  } catch (error) {
    ticketsContainer.innerHTML = `
      <p class="results-message">
        Unable to load your tickets: ${error.message}
      </p>
    `;
  }
}

loadTickets();