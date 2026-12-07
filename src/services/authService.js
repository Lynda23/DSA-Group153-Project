import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
  createHmac
} from 'node:crypto';
import { promisify } from 'node:util';
import { createId } from '../domain/ids.js';
import {
  ValidationError,
  UnauthenticatedError
} from '../domain/errors.js';

const scrypt = promisify(scryptCallback);


const TOKEN_LIFETIME_SECONDS = 60 * 60;
const ALLOWED_ROLES = ['ATTENDEE', 'ORGANIZER', 'STAFF'];

function createSignature(payload, secret) {
  if (!secret || secret.length < 32) {
    throw new Error(
      'TOKEN_SECRET must contain at least 32 characters.'
    );
  }

  return createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
}

export class AuthService {
constructor(repository,{ tokenSecret = process.env.TOKEN_SECRET } = {}) {
    this.repository = repository;
    this.tokenSecret = tokenSecret;
  }

  async hashPassword(password) {
    if (typeof password !== 'string' || password.length < 8) {
      throw new ValidationError(
        'Password must contain at least 8 characters.'
      );
    }

    const salt = randomBytes(16).toString('hex');
    const derivedKey = await scrypt(password, salt, 64);

    return {
      salt,
      passwordHash: derivedKey.toString('hex')
    };
  }

  async verifyPassword(password, salt, passwordHash) {
  if (
    typeof password !== 'string' ||
    typeof salt !== 'string' ||
    typeof passwordHash !== 'string' ||
    !/^[a-f0-9]{32}$/.test(salt) ||
    !/^[a-f0-9]{128}$/i.test(passwordHash)
  ) {
    return false;
  }

  const derivedKey = await scrypt(password, salt, 64);
  const storedKey = Buffer.from(passwordHash, 'hex');

  return timingSafeEqual(derivedKey, storedKey);
}

  async signup({ email, password }) {
    if (typeof email !== 'string' || !email.trim()) {
      throw new ValidationError('A valid email address is required.');
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new ValidationError('Please provide a valid email address.');
    }

    const role = 'ATTENDEE'; // Default role

    const existingUser = await this.repository.getUserByEmail(
      normalizedEmail
    );

    if (existingUser) {
      throw new ValidationError('An account with this email already exists.');
    }

    const { salt, passwordHash } = await this.hashPassword(password);

    const user = {
      id: createId(),
      email: normalizedEmail,
      passwordHash,
      salt,
      role,
      createdAt: new Date().toISOString()
    };

    await this.repository.saveUser(user);

    return {
      id: user.id,
      email: user.email,
      role: user.role
    };
  }

  async login({ email, password }) {
    if (
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      throw new UnauthenticatedError('Invalid email or password.');
    }

    const user = await this.repository.getUserByEmail(
      email.trim().toLowerCase()
    );

    if (
      !user ||
      !(await this.verifyPassword(
        password,
        user.salt,
        user.passwordHash
      ))
    ) {
      throw new UnauthenticatedError('Invalid email or password.');
    }

    const now = Math.floor(Date.now() / 1000);

    const tokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      iat: now,
      exp: now + TOKEN_LIFETIME_SECONDS
    };

    const encodedPayload = Buffer
      .from(JSON.stringify(tokenPayload))
      .toString('base64url');

    const signature = createSignature(encodedPayload, this.tokenSecret);

    return {
      token: `${encodedPayload}.${signature}`,
      expiresAt: tokenPayload.exp,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    };
  }

  verifyToken(token) {
    if (typeof token !== 'string') {
      throw new UnauthenticatedError('A valid authentication token is required.');
    }

    const parts = token.split('.');

    if (parts.length !== 2) {
      throw new UnauthenticatedError('Invalid authentication token.');
    }

    const [payload, signature] = parts;

    const expectedSignature = createSignature(payload, this.tokenSecret);

    const supplied = Buffer.from(signature);
    const expected = Buffer.from(expectedSignature);

    if (
      supplied.length !== expected.length ||
      !timingSafeEqual(supplied, expected)
    ) {
      throw new UnauthenticatedError('Invalid authentication token.');
    }

    let decoded;

    try {
      decoded = JSON.parse(
        Buffer.from(payload, 'base64url').toString('utf8')
      );
    } catch {
      throw new UnauthenticatedError('Invalid authentication token.');
    }

    if (
      !decoded.sub ||
      !decoded.email ||
      !ALLOWED_ROLES.includes(decoded.role) ||
      !Number.isFinite(decoded.exp) ||
      decoded.exp <= Math.floor(Date.now() / 1000)
    ) {
      throw new UnauthenticatedError(
        'Authentication token is invalid or has expired.'
      );
    }

    return decoded;
  }
}