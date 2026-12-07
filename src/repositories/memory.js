export class MemoryRepository {
  constructor() {
    this.events = new Map();
    this.tiers = new Map();
    this.bookings = new Map();
  }

  async saveEvent(event) {
    this.events.set(event.id, event);
    return event;
  }

  async getEvent(id) {
    return this.events.get(id) ?? null;
  }

  async listEvents() {
    return [...this.events.values()];
  }

  async saveTier(tier) {
    this.tiers.set(tier.id, tier);
    return tier;
  }

  async getTier(id) {
    return this.tiers.get(id) ?? null;
  }

  async listTiersForEvent(eventId) {
    return [...this.tiers.values()].filter(
      (tier) => tier.eventId === eventId
    );
  }

  async saveBooking(booking) {
    this.bookings.set(booking.reference, booking);
    return booking;
  }

  async getBookingByReference(reference) {
    return this.bookings.get(reference) ?? null;
  }

  async listBookingsForUser(userId) {
    return [...this.bookings.values()].filter(
      (booking) => booking.attendeeId === userId
    );
  }
}