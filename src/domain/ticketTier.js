import { createId } from './ids.js';
import { TicketInventory } from './inventory.js';

export class TicketTier {
  constructor({
    id = createId(),
    eventId,
    name,
    priceInMinorUnits,
    capacity
  }) {
    if (typeof eventId !== 'string' || !eventId.trim()) {
      throw new TypeError('Event ID is required.');
    }

    if (typeof name !== 'string' || !name.trim()) {
      throw new TypeError('Ticket tier name is required.');
    }

    if (!Number.isSafeInteger(priceInMinorUnits) || priceInMinorUnits < 0) {
      throw new TypeError('Ticket price must be a non-negative integer.');
    }

    if (!Number.isInteger(capacity) || capacity < 0) {
      throw new TypeError('Ticket capacity must be a non-negative integer.');
    }

    this.id = id;
    this.eventId = eventId;
    this.name = name.trim();
    this.priceInMinorUnits = priceInMinorUnits;
    this.inventory = new TicketInventory(capacity);
  }

  getAvailability() {
    return this.inventory.getAvailability();
  }
}