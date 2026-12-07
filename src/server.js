import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { createRequestHandler } from './api/handler.js';
import { MemoryRepository } from './repositories/memory.js';
import { EventService } from './services/eventService.js';
import { BookingService } from './services/bookingService.js';
import { MockPaymentGateway } from './lib/mockPaymentGateway.js';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const publicDirectory = path.resolve(currentDirectory, '../public');

export function createAppServer({
  repository = new MemoryRepository(),
  paymentGateway = new MockPaymentGateway(),
  staticDirectory = publicDirectory
} = {}) {
  const eventService = new EventService(repository);
  const bookingService = new BookingService(repository, paymentGateway);

  const handler = createRequestHandler({
    publicDirectory: staticDirectory,
    eventService,
    bookingService
  });

  return createServer(handler);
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
