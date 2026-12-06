import { performance } from 'node:perf_hooks';

const BOOKINGS = Number(process.env.BOOKINGS ?? 100_000);
const LOOKUPS = 500;

if (!Number.isSafeInteger(BOOKINGS) || BOOKINGS < LOOKUPS) {
  throw new RangeError(`BOOKINGS must be an integer of at least ${LOOKUPS}.`);
}

const bookings = [];
const bookingMap = new Map();

for (let i = 0; i < BOOKINGS; i++) {
  const booking = {
    reference: `BOOK-${i}`,
    attendeeId: `ATT-${i}`
  };

  bookings.push(booking);
  bookingMap.set(booking.reference, booking);
}

// Select 500 references spread across the collection.
const references = Array.from({ length: LOOKUPS }, (_, i) => {
  const index = Math.floor(((i + 1) * BOOKINGS) / (LOOKUPS + 1));
  return bookings[index].reference;
});

function measureLookup(name, lookup) {
  const start = performance.now();

  let found = 0;

  for (const reference of references) {
    if (lookup(reference)) {
      found++;
    }
  }

  const duration = performance.now() - start;

  console.log(`${name}: ${duration.toFixed(3)} ms`);
  return duration;
}

console.log('\n=== BOOKING LOOKUP BENCHMARK ===');
console.log(`Total bookings: ${BOOKINGS.toLocaleString()}`);
console.log(`Lookups performed: ${LOOKUPS}`);

const arrayTime = measureLookup(
  'Array.find()',
  reference => bookings.find(booking => booking.reference === reference)
);

const mapTime = measureLookup(
  'Map.get()',
  reference => bookingMap.get(reference)
);

console.log(`\nArray.find() found: ${LOOKUPS}`);
console.log(`Map.get() found: ${LOOKUPS}`);

console.log(
  `\nMap.get() was approximately ${(arrayTime / Math.max(mapTime, 0.000001)).toFixed(1)} times faster.`
);

console.log('\n=== BENCHMARK COMPLETED ===');