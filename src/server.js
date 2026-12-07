import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequestHandler } from './api/handler.js';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const publicDirectory = path.resolve(currentDirectory, '../public');

const PORT = Number(process.env.PORT) || 3000;

const server = createServer(
  createRequestHandler(publicDirectory)
);

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

export default server;