
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT,
    password_hash TEXT,
    salt TEXT,
    role TEXT NOT NULL DEFAULT 'ATTENDEE'
        CHECK (role IN ('ATTENDEE', 'ORGANIZER', 'STAFF')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    organizer_id TEXT,
    title TEXT NOT NULL CHECK (length(trim(title)) > 0),
    description TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    venue TEXT NOT NULL CHECK (length(trim(venue)) > 0),
    starts_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (organizer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS ticket_tiers (
    id TEXT PRIMARY KEY,
    event_id TEXT NOT NULL,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    price_in_minor_units INTEGER NOT NULL
        CHECK (price_in_minor_units >= 0),
    capacity INTEGER NOT NULL CHECK (capacity >= 0),
    sold INTEGER NOT NULL DEFAULT 0,
    CHECK (sold >= 0 AND sold <= capacity),
    UNIQUE (event_id, name),
    FOREIGN KEY (event_id) REFERENCES events(id)
);

CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    reference TEXT NOT NULL UNIQUE,
    attendee_id TEXT NOT NULL,
    event_id TEXT NOT NULL,
    ticket_tier_id TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price_in_minor_units INTEGER NOT NULL
        CHECK (unit_price_in_minor_units >= 0),
    total_price_in_minor_units INTEGER NOT NULL
        CHECK (total_price_in_minor_units >= 0),
    status TEXT NOT NULL
        CHECK (status IN ('PENDING', 'PAID', 'CANCELLED')),
    created_at TEXT NOT NULL,
    FOREIGN KEY (attendee_id) REFERENCES users(id),
    FOREIGN KEY (event_id) REFERENCES events(id),
    FOREIGN KEY (ticket_tier_id) REFERENCES ticket_tiers(id)
);

CREATE INDEX IF NOT EXISTS idx_events_organizer
    ON events(organizer_id);

CREATE INDEX IF NOT EXISTS idx_ticket_tiers_event
    ON ticket_tiers(event_id);

CREATE INDEX IF NOT EXISTS idx_bookings_attendee
    ON bookings(attendee_id);

CREATE INDEX IF NOT EXISTS idx_bookings_tier
    ON bookings(ticket_tier_id);
