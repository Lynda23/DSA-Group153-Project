import { signup } from '../api.js';

const signupForm = document.querySelector('#signupForm');
const signupMessage = document.querySelector('#signupMessage');

signupForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = document.querySelector('#email').value.trim();
  const password = document.querySelector('#password').value;

  signupMessage.textContent = 'Creating your account...';

  try {
    await signup({ email, password });

    signupMessage.textContent =
      'Account created successfully. Redirecting to login...';

    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1000);
  } catch (error) {
    signupMessage.textContent =
      error.message || 'Unable to create your account.';
  }
});