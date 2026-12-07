import test from 'node:test';
import assert from 'node:assert/strict';
import { createId, createReferenceCode } from '../src/domain/ids.js';

test('creates unique IDs', () => {
  const first = createId();
  const second = createId();

  assert.notEqual(first, second);
});

test('creates an 8-character reference code by default', () => {
  const code = createReferenceCode();

  assert.equal(code.length, 8);
});

test('creates a reference code of the requested length', () => {
  const code = createReferenceCode(12);

  assert.equal(code.length, 12);
});

test('rejects invalid reference code lengths', () => {
  assert.throws(() => createReferenceCode(4), RangeError);
  assert.throws(() => createReferenceCode(33), RangeError);
});