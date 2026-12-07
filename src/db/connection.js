import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const schemaPath = fileURLToPath(
  new URL('./schema.sql', import.meta.url)
);

function migrateUsersTable(db) {
  const columns = db.prepare('PRAGMA table_info(users)').all();
  const existingColumns = new Set(columns.map((column) => column.name));

  const migrations = [
    ['email', 'TEXT'],
    ['password_hash', 'TEXT'],
    ['salt', 'TEXT'],
    ['role', "TEXT NOT NULL DEFAULT 'ATTENDEE'"]
  ];

  for (const [columnName, columnDefinition] of migrations) {
    if (!existingColumns.has(columnName)) {
      db.exec(
        `ALTER TABLE users ADD COLUMN ${columnName} ${columnDefinition}`
      );
    }
  }

  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email
    ON users(email)
    WHERE email IS NOT NULL
  `);
}

export function createDatabase(databasePath = 'data/ticketing.sqlite') {
  const resolvedPath = databasePath === ':memory:'
    ? databasePath
    : resolve(databasePath);

  if (resolvedPath !== ':memory:') {
    mkdirSync(dirname(resolvedPath), { recursive: true });
  }

  const db = new DatabaseSync(resolvedPath);

  db.exec('PRAGMA foreign_keys = ON;');

  const schema = readFileSync(schemaPath, 'utf8')
    .replace(/^\uFEFF/, '');

  db.exec(schema);

  migrateUsersTable(db);

  return db;
}
