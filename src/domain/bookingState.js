export const BookingStatus = Object.freeze({
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PAID: 'PAID',
  CANCELLED: 'CANCELLED'
});

const transitions = {
  [BookingStatus.PENDING]: [
    BookingStatus.CONFIRMED,
    BookingStatus.PAID,
    BookingStatus.CANCELLED
  ],
  [BookingStatus.CONFIRMED]: [
    BookingStatus.CANCELLED
  ],
  [BookingStatus.PAID]: [],
  [BookingStatus.CANCELLED]: []
};

export function canTransition(currentStatus, nextStatus) {
  return transitions[currentStatus]?.includes(nextStatus) ?? false;
}