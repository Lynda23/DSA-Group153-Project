import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { createRequestHandler } from './api/handler.js';
import { createDatabase } from './db/connection.js';
import { SQLiteRepository } from './repositories/sqlite.js';
import { EventService } from './services/eventService.js';
import { BookingService } from './services/bookingService.js';
import { MockPaymentGateway } from './lib/mockPaymentGateway.js';
import { AuthService } from './services/authService.js';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const publicDirectory = path.resolve(currentDirectory, '../public');

export function createAppServer({
  repository,
  paymentGateway = new MockPaymentGateway(),
  staticDirectory = publicDirectory,
  tokenSecret = process.env.TOKEN_SECRET
} = {}) {
  const db = repository ? null : createDatabase();
  const activeRepository = repository ?? new SQLiteRepository(db);

  const authService = new AuthService(activeRepository, { tokenSecret });
  const eventService = new EventService(activeRepository);
  const bookingService = new BookingService(activeRepository, paymentGateway);

  const handler = createRequestHandler({
    publicDirectory: staticDirectory,
    authService,
    eventService,
    bookingService
  });

  const server = createServer(handler);

  if (db) {
    server.on('close', () => db.close());
  }

  return server;
}

const server = createAppServer();
const PORT = Number(process.env.PORT) || 3000;

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

export default server;