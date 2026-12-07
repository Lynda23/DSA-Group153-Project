import test from 'node:test';
import assert from 'node:assert/strict';
import { searchEvents } from '../src/domain/eventQueries.js';
import {
  compareEventsByDate,
  compareEventsByTitle,
  sortEventsByDate,
  sortEventsByTitle
} from '../src/domain/eventQueries.js';

const events = [
  {
    title: 'Tech Conference',
    description: 'A conference about artificial intelligence.',
    venue: 'Abuja',
    startsAt: '2027-05-10T10:00:00Z'
  },
  {
    title: 'Music Festival',
    description: 'Live music and entertainment.',
    venue: 'Lagos',
    startsAt: '2027-06-15T10:00:00Z'
  },
  {
    title: 'Business Summit',
    description: 'Technology and business innovation.',
    venue: 'Port Harcourt',
    startsAt: '2027-04-20T10:00:00Z'
  }
];

test('finds events by title', () => {
  const results = searchEvents(events, 'conference');

  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'Tech Conference');
});

test('finds events by description', () => {
  const results = searchEvents(events, 'artificial intelligence');

  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'Tech Conference');
});

test('finds events by venue', () => {
  const results = searchEvents(events, 'lagos');

  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'Music Festival');
});

test('search is case-insensitive and supports partial matches', () => {
  const results = searchEvents(events, 'TECH');

  assert.equal(results.length, 2);
});

test('returns all events for an empty search', () => {
  const results = searchEvents(events, '');

  assert.equal(results.length, events.length);
  assert.notEqual(results, events);
});

test('returns an empty array when nothing matches', () => {
  const results = searchEvents(events, 'wedding');

  assert.deepEqual(results, []);
});

test('does not modify the original events array', () => {
  const originalEvents = [...events];

  searchEvents(events, 'music');

  assert.deepEqual(events, originalEvents);
});

test('rejects invalid inputs', () => {
  assert.throws(() => searchEvents('not an array', 'music'), TypeError);
  assert.throws(() => searchEvents(events, 123), TypeError);
});

test('comparators return zero for equal sorting values', () => {
  const firstEvent = {
    title: 'Technology Summit',
    startsAt: '2027-05-10T10:00:00Z'
  };

  const secondEvent = {
    title: 'Technology Summit',
    startsAt: '2027-05-10T10:00:00Z'
  };

  assert.equal(compareEventsByDate(firstEvent, secondEvent), 0);
  assert.equal(compareEventsByTitle(firstEvent, secondEvent), 0);
});

const datedEvents = [
  {
    title: 'Tech Conference',
    description: 'A conference about artificial intelligence.',
    venue: 'Abuja',
    startsAt: '2027-05-10T10:00:00Z'
  },
  {
    title: 'Music Festival',
    description: 'Live music and entertainment.',
    venue: 'Lagos',
    startsAt: '2027-06-15T10:00:00Z'
  },
  {
    title: 'Business Summit',
    description: 'Technology and business innovation.',
    venue: 'Port Harcourt',
    startsAt: '2027-04-20T10:00:00Z'
  }
];

test('sorts events by date from earliest to latest', () => {
  const results = sortEventsByDate(events, 'asc');

  assert.deepEqual(
    results.map((event) => event.title),
    ['Business Summit', 'Tech Conference', 'Music Festival']
  );
});

test('sorts events by date from latest to earliest', () => {
  const results = sortEventsByDate(events, 'desc');

  assert.deepEqual(
    results.map((event) => event.title),
    ['Music Festival', 'Tech Conference', 'Business Summit']
  );
});

test('sorts events alphabetically by title', () => {
  const results = sortEventsByTitle(events);

  assert.deepEqual(
    results.map((event) => event.title),
    ['Business Summit', 'Music Festival', 'Tech Conference']
  );
});

test('preserves the original order of events with equal dates', () => {
  const sameDateEvents = [
    { title: 'Event A', startsAt: '2027-05-10T10:00:00Z' },
    { title: 'Event B', startsAt: '2027-05-10T10:00:00Z' },
    { title: 'Event C', startsAt: '2027-05-10T10:00:00Z' }
  ];

  const results = sortEventsByDate(sameDateEvents);

  assert.deepEqual(
    results.map((event) => event.title),
    ['Event A', 'Event B', 'Event C']
  );
});

test('does not modify the original array when sorting', () => {
  const originalEvents = [...events];

  sortEventsByDate(events);
  sortEventsByTitle(events);

  assert.deepEqual(events, originalEvents);
});

test('rejects an invalid sorting direction', () => {
  assert.throws(
    () => sortEventsByDate(events, 'sideways'),
    TypeError
  );
});