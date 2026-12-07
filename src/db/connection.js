import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const schemaPath = fileURLToPath(
  new URL('./schema.sql', import.meta.url)
);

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

  return db;
}