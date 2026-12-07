import {
  createEvent,
  createTicketTier,
  publishEvent,
  getCurrentUser,
  isLoggedIn,
  logout
} from '../api.js';

const eventForm = document.querySelector('#eventForm');
const message = document.querySelector('#organizerMessage');
const logoutLink = document.querySelector('#logoutLink');

const user = getCurrentUser();

if (!isLoggedIn()) {
  window.location.href = 'login.html';
} else if (user?.role !== 'ORGANIZER') {
  message.textContent =
    'Access denied. This dashboard is for organizers only.';
  eventForm.hidden = true;
}

logoutLink.addEventListener('click', (event) => {
  event.preventDefault();
  logout();
  window.location.href = 'index.html';
});

eventForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!isLoggedIn() || user?.role !== 'ORGANIZER') {
    message.textContent = 'You are not authorised to create events.';
    return;
  }

  message.textContent = 'Creating your event...';

  try {
    const eventData = await createEvent({
      title: document.querySelector('#title').value.trim(),
      description: document.querySelector('#description').value.trim(),
      city: document.querySelector('#city').value.trim(),
      venue: document.querySelector('#venue').value.trim(),
      startsAt: new Date(
        document.querySelector('#startsAt').value
      ).toISOString()
    });

    const priceNaira = Number(
      document.querySelector('#price').value
    );

    await createTicketTier(eventData.id, {
      name: document.querySelector('#tierName').value.trim(),
      priceInMinorUnits: Math.round(priceNaira * 100),
      totalSeats: Number(
        document.querySelector('#capacity').value
      )
    });

    await publishEvent(eventData.id);

    message.textContent =
      'Your event has been created and published successfully!';

    eventForm.reset();
  } catch (error) {
    message.textContent =
      error.message || 'Unable to create the event.';
  }
});