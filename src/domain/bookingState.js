export const BookingStatus = Object.freeze({
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED'
});

const transitions = {
  [BookingStatus.PENDING]: [
    BookingStatus.CONFIRMED,
    BookingStatus.CANCELLED
  ],
  [BookingStatus.CONFIRMED]: [
    BookingStatus.CANCELLED
  ],
  [BookingStatus.CANCELLED]: []
};

export function canTransition(currentStatus, nextStatus) {
  return transitions[currentStatus]?.includes(nextStatus) ?? false;
}