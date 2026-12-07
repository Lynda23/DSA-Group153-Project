import {
  getEvent,
  createBooking,
  payBooking,
  expireBooking
} from '../api.js';

import {
  createElement,
  formatPrice,
  formatDate
} from '../ui.js';

const eventId = new URLSearchParams(window.location.search).get('id');

const eventMessage = document.querySelector('#eventMessage');
const eventDetails = document.querySelector('#eventDetails');
const bookingSection = document.querySelector('#bookingSection');
const checkoutSection = document.querySelector('#checkoutSection');
const confirmationSection = document.querySelector('#confirmationSection');

const tierSelect = document.querySelector('#ticketTier');
const quantityInput = document.querySelector('#ticketQuantity');
const availabilityMessage = document.querySelector('#ticketAvailability');
const bookingTotal = document.querySelector('#bookingTotal');
const bookingMessage = document.querySelector('#bookingMessage');
const continueButton = document.querySelector('#continueButton');
const bookingForm = document.querySelector('#bookingForm');

const paymentForm = document.querySelector('#paymentForm');
const paymentMessage = document.querySelector('#paymentMessage');
const payButton = document.querySelector('#payButton');
const checkoutTotal = document.querySelector('#checkoutTotal');
const countdownDisplay = document.querySelector('#countdown');

let currentEvent = null;
let currentBooking = null;
let selectedTier = null;
let countdownInterval = null;
let checkoutEndsAt = null;

function showMessage(element, message) {
  element.textContent = message;
}

function getSelectedTier() {
  return currentEvent.tiers.find(
    (tier) => tier.id === tierSelect.value
  );
}

function updateTicketSelection() {
  selectedTier = getSelectedTier();

  if (!selectedTier) {
    quantityInput.max = 10;
    quantityInput.value = 1;
    quantityInput.disabled = true;
    continueButton.disabled = true;
    availabilityMessage.textContent = '';
    bookingTotal.textContent = formatPrice(0);
    return;
  }

  const maximumQuantity = Math.min(10, selectedTier.seatsLeft);

  quantityInput.disabled = maximumQuantity < 1;
  quantityInput.max = maximumQuantity;
  quantityInput.value = maximumQuantity > 0 ? 1 : 0;

  continueButton.disabled = maximumQuantity < 1;

  availabilityMessage.textContent = maximumQuantity > 0
    ? `${selectedTier.seatsLeft} tickets available. Maximum ${maximumQuantity} per booking.`
    : 'This ticket type is sold out.';

  updateTotal();
}

function updateTotal() {
  if (!selectedTier) {
    bookingTotal.textContent = formatPrice(0);
    return;
  }

  const quantity = Number(quantityInput.value);
  const maximumQuantity = Math.min(10, selectedTier.seatsLeft);

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > maximumQuantity
  ) {
    bookingTotal.textContent = formatPrice(0);
    return;
  }

  bookingTotal.textContent = formatPrice(
    selectedTier.priceCents * quantity
  );
}

function renderEvent(event) {
  document.querySelector('#eventCity').textContent = event.city;
  document.querySelector('#eventTitle').textContent = event.title;
  document.querySelector('#eventDescription').textContent = event.description;
  document.querySelector('#eventVenue').textContent = `Venue: ${event.venue}`;
  document.querySelector('#eventDate').textContent =
    `Date: ${formatDate(event.startsAt)}`;

  eventDetails.hidden = false;

  const availableTiers = event.tiers.filter(
    (tier) => tier.seatsLeft > 0
  );

  availableTiers.forEach((tier) => {
    const option = createElement(
      'option',
      '',
      `${tier.name} — ${formatPrice(tier.priceCents)} (${tier.seatsLeft} available)`
    );

    option.value = tier.id;
    tierSelect.append(option);
  });

  bookingSection.hidden = false;

  if (availableTiers.length === 0) {
    tierSelect.disabled = true;
    quantityInput.disabled = true;
    continueButton.disabled = true;
    showMessage(bookingMessage, 'Sorry, all tickets for this event are sold out.');
  }
}

async function loadEvent() {
  if (!eventId) {
    showMessage(eventMessage, 'No event was selected.');
    return;
  }

  try {
    currentEvent = await getEvent(eventId);

    if (!currentEvent) {
      showMessage(eventMessage, 'Event not found or no longer available.');
      return;
    }

    eventMessage.hidden = true;
    renderEvent(currentEvent);
  } catch (error) {
    showMessage(
      eventMessage,
      error.message || 'Unable to load event details.'
    );
  }
}

function stopCountdown() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
}

function updateCountdown() {
  const remainingMilliseconds = checkoutEndsAt - Date.now();

  if (remainingMilliseconds <= 0) {
    stopCountdown();
    expireCheckout();
    return;
  }

  const totalSeconds = Math.ceil(remainingMilliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  countdownDisplay.textContent =
    `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

async function expireCheckout() {
  if (!currentBooking) return;

  payButton.disabled = true;

  try {
    await expireBooking(currentBooking.reference);
    currentBooking = null;

    checkoutSection.hidden = true;
    bookingSection.hidden = false;

    showMessage(
      bookingMessage,
      'Your checkout time expired. Please select your tickets again.'
    );

    await refreshEvent();
  } catch (error) {
    showMessage(
      paymentMessage,
      error.message || 'Unable to expire this booking.'
    );
  }
}

async function refreshEvent() {
  currentEvent = await getEvent(eventId);

  if (!currentEvent) return;

  const previousTierId = tierSelect.value;

  tierSelect.replaceChildren(
    createElement('option', '', 'Select a ticket type')
  );

  currentEvent.tiers
    .filter((tier) => tier.seatsLeft > 0)
    .forEach((tier) => {
      const option = createElement(
        'option',
        '',
        `${tier.name} — ${formatPrice(tier.priceCents)} (${tier.seatsLeft} available)`
      );

      option.value = tier.id;
      tierSelect.append(option);
    });

  if (currentEvent.tiers.some(
    (tier) => tier.id === previousTierId && tier.seatsLeft > 0
  )) {
    tierSelect.value = previousTierId;
  }

  updateTicketSelection();
}

tierSelect.addEventListener('change', updateTicketSelection);

quantityInput.addEventListener('input', updateTotal);

bookingForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  selectedTier = getSelectedTier();

  if (!selectedTier) {
    showMessage(bookingMessage, 'Please select a ticket type.');
    return;
  }

  const quantity = Number(quantityInput.value);
  const maximumQuantity = Math.min(10, selectedTier.seatsLeft);

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > maximumQuantity
  ) {
    showMessage(
      bookingMessage,
      `Please choose between 1 and ${maximumQuantity} tickets.`
    );
    return;
  }

  continueButton.disabled = true;
  showMessage(bookingMessage, 'Creating your booking...');

  try {
    currentBooking = await createBooking({
      eventId,
      tierId: selectedTier.id,
      quantity
    });

    checkoutTotal.textContent = formatPrice(currentBooking.amountCents);

    bookingSection.hidden = true;
    checkoutSection.hidden = false;

    paymentMessage.textContent = '';
    paymentForm.reset();
    payButton.disabled = false;

    checkoutEndsAt = Date.now() + 10 * 60 * 1000;

    updateCountdown();
    stopCountdown();

    countdownInterval = setInterval(updateCountdown, 1000);
  } catch (error) {
    showMessage(
      bookingMessage,
      error.message || 'Unable to create your booking.'
    );

    await refreshEvent();
  } finally {
    continueButton.disabled = false;
  }
});

paymentForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!currentBooking) {
    showMessage(paymentMessage, 'No active booking was found.');
    return;
  }

  if (Date.now() >= checkoutEndsAt) {
    await expireCheckout();
    return;
  }

  const cardholderName =
    document.querySelector('#cardholderName').value.trim();

  const paymentToken =
    document.querySelector('#cardNumber').value.trim();

  if (!cardholderName || !paymentToken) {
    showMessage(paymentMessage, 'Please complete the payment details.');
    return;
  }

  payButton.disabled = true;
  showMessage(paymentMessage, 'Processing your mock payment...');

  try {
    const paidBooking = await payBooking(
      currentBooking.reference,
      paymentToken
    );

    stopCountdown();

    checkoutSection.hidden = true;
    confirmationSection.hidden = false;

    document.querySelector('#bookingReference').textContent =
      paidBooking.reference;

    currentBooking = null;
  } catch (error) {
    showMessage(
      paymentMessage,
      error.message || 'Payment failed. Please try again.'
    );

    payButton.disabled = false;
  }
});

loadEvent();
