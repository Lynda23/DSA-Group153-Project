import { login } from '../api.js';

const loginForm = document.querySelector('#loginForm');
const loginMessage = document.querySelector('#loginMessage');

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = document.querySelector('#email').value.trim();
  const password = document.querySelector('#password').value;

  loginMessage.textContent = 'Signing in...';

  try {
    const result = await login({ email, password });

    loginMessage.textContent = 'Login successful. Redirecting...';

    const redirect = new URLSearchParams(window.location.search)
      .get('redirect');

    if (redirect && new URL(redirect).origin === window.location.origin) {
      window.location.href = redirect;
    } else if (result.user.role === 'ORGANIZER') {
      window.location.href = 'organizer.html';
    } else {
      window.location.href = 'my-tickets.html';
    }
  } catch (error) {
    loginMessage.textContent = error.message || 'Unable to log in.';
  }
});