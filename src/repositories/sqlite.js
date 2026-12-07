import { Event } from '../domain/event.js';
import { TicketTier } from '../domain/ticketTier.js';
import { Booking } from '../domain/booking.js';
import { SoldOutError } from '../domain/errors.js';
export class SQLiteRepository {
  constructor(db) {
    this.db = db;
  }

  ensureUser(userId) {
    if (!userId) return;

    this.db.prepare(`
      INSERT INTO users (id)
      VALUES (?)
      ON CONFLICT(id) DO NOTHING
    `).run(userId);
  }

  async saveUser(user) {
    this.db.prepare(`
      INSERT INTO users (
        id, email, password_hash, salt, role, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      user.id,
      user.email,
      user.passwordHash,
      user.salt,
      user.role,
      user.createdAt
    );

    return user;
  }

  async getUserByEmail(email) {
    const row = this.db.prepare(`
      SELECT * FROM users WHERE email = ?
    `).get(email);

    if (!row) return null;

    return {
      id: row.id,
      email: row.email,
      passwordHash: row.password_hash,
      salt: row.salt,
      role: row.role,
      createdAt: row.created_at
    };
  }

  async getUserById(id) {
    const row = this.db.prepare(`
      SELECT * FROM users WHERE id = ?
    `).get(id);

    if (!row) return null;

    return {
      id: row.id,
      email: row.email,
      passwordHash: row.password_hash,
      salt: row.salt,
      role: row.role,
      createdAt: row.created_at
    };
  }
  async saveEvent(event) {
    this.ensureUser(event.organizerId);

    this.db.prepare(`
      INSERT INTO events (
        id, organizer_id, title, description,
        city, venue, starts_at, status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        organizer_id = excluded.organizer_id,
        title = excluded.title,
        description = excluded.description,
        city = excluded.city,
        venue = excluded.venue,
        starts_at = excluded.starts_at,
        status = excluded.status
    `).run(
      event.id,
      event.organizerId,
      event.title,
      event.description,
      event.city,
      event.venue,
      event.startsAt,
      event.status
    );

    return event;
  }

  async getEvent(id) {
    const row = this.db.prepare(`
      SELECT * FROM events WHERE id = ?
    `).get(id);

    if (!row) return null;

    const event = new Event({
      id: row.id,
      organizerId: row.organizer_id,
      title: row.title,
      description: row.description,
      city: row.city,
      venue: row.venue,
      startsAt: row.starts_at,
      status: row.status
    });

    const tiers = await this.listTiersForEvent(event.id);

    for (const tier of tiers) {
      event.addTicketTier(tier);
    }

    return event;
  }

  async listEvents() {
    const rows = this.db.prepare(`
      SELECT id FROM events ORDER BY created_at
    `).all();

    const events = [];

    for (const row of rows) {
      events.push(await this.getEvent(row.id));
    }

    return events;
  }
  async listEventsForOrganizer(organizerId) {
    const rows = this.db.prepare(`
    SELECT id FROM events
    WHERE organizer_id = ?
    ORDER BY created_at
    `).all(organizerId);

    const events = [];

    for (const row of rows) {
    events.push(await this.getEvent(row.id));
    }

    return events;
  }

  async saveTier(tier) {
    this.db.prepare(`
      INSERT INTO ticket_tiers (
        id, event_id, name, price_in_minor_units,
        capacity, sold
      )
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        price_in_minor_units = excluded.price_in_minor_units,
        capacity = excluded.capacity,
        sold = excluded.sold
    `).run(
      tier.id,
      tier.eventId,
      tier.name,
      tier.priceInMinorUnits,
      tier.inventory.totalSeats,
      tier.inventory.bookedSeats
    );

    return tier;
  }

  async getTier(id) {
    const row = this.db.prepare(`
      SELECT * FROM ticket_tiers WHERE id = ?
    `).get(id);

    if (!row) return null;

    const tier = new TicketTier({
      id: row.id,
      eventId: row.event_id,
      name: row.name,
      priceInMinorUnits: row.price_in_minor_units,
      capacity: row.capacity
    });

    tier.inventory.bookedSeats = row.sold;
    tier.inventory.availableSeats = row.capacity - row.sold;

    return tier;
  }

  async listTiersForEvent(eventId) {
    const rows = this.db.prepare(`
      SELECT * FROM ticket_tiers
      WHERE event_id = ?
      ORDER BY rowid
    `).all(eventId);

    return rows.map((row) => {
      const tier = new TicketTier({
        id: row.id,
        eventId: row.event_id,
        name: row.name,
        priceInMinorUnits: row.price_in_minor_units,
        capacity: row.capacity
      });

      tier.inventory.bookedSeats = row.sold;
      tier.inventory.availableSeats = row.capacity - row.sold;

      return tier;
    });
  }

  async saveBooking(booking) {
    this.ensureUser(booking.attendeeId);

    this.db.exec('BEGIN IMMEDIATE');

    try {
      const existing = this.db.prepare(`
        SELECT id FROM bookings WHERE reference = ?
      `).get(booking.reference);

      if (existing) {
        this.db.prepare(`
          UPDATE bookings
          SET status = ?
          WHERE reference = ?
        `).run(booking.status, booking.reference);
      } else {
        const inventoryUpdate = this.db.prepare(`
          UPDATE ticket_tiers
          SET sold = sold + ?
          WHERE id = ?
            AND sold + ? <= capacity
        `).run(
          booking.quantity,
          booking.ticketTierId,
          booking.quantity
        );

        if (inventoryUpdate.changes === 0) {
          throw new SoldOutError('Not enough tickets available.');
        }

        this.db.prepare(`
          INSERT INTO bookings (
            id, reference, attendee_id, event_id,
            ticket_tier_id, quantity,
            unit_price_in_minor_units,
            total_price_in_minor_units,
            status, created_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          booking.id,
          booking.reference,
          booking.attendeeId,
          booking.eventId,
          booking.ticketTierId,
          booking.quantity,
          booking.unitPriceInMinorUnits,
          booking.totalPriceInMinorUnits,
          booking.status,
          booking.createdAt
        );
      }

      this.db.exec('COMMIT');
      return booking;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  async getBookingByReference(reference) {
    const row = this.db.prepare(`
      SELECT * FROM bookings WHERE reference = ?
    `).get(reference);

    if (!row) return null;

    return this.hydrateBooking(row);
  }

  async listBookingsForUser(userId) {
    const rows = this.db.prepare(`
      SELECT * FROM bookings
      WHERE attendee_id = ?
      ORDER BY created_at
    `).all(userId);

    return rows.map((row) => this.hydrateBooking(row));
  }

  hydrateBooking(row) {
    const booking = new Booking({
      id: row.id,
      reference: row.reference,
      attendeeId: row.attendee_id,
      eventId: row.event_id,
      ticketTierId: row.ticket_tier_id,
      quantity: row.quantity,
      unitPriceInMinorUnits: row.unit_price_in_minor_units,
      status: row.status
    });

    booking.createdAt = row.created_at;

    return booking;
  }
}