import { randomUUID, randomBytes } from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function createId() {
  return randomUUID();
}

export function createReferenceCode(length = 8) {
  if (!Number.isInteger(length) || length < 6 || length > 32) {
    throw new RangeError('Reference length must be between 6 and 32.');
  }

  let code = '';

  while (code.length < length) {
    for (const byte of randomBytes(length)) {
      if (byte >= 224) continue;

      code += ALPHABET[byte % ALPHABET.length];

      if (code.length === length) break;
    }
  }

  return code;
}