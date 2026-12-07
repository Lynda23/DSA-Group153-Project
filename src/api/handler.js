import { readFile } from 'node:fs/promises';
import path from 'node:path';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

export function createRequestHandler(publicDirectory) {
  const root = path.resolve(publicDirectory);

  return async function handleRequest(request, response) {
    try {
      const url = new URL(request.url, 'http://localhost');

      if (url.pathname === '/health') {
        if (request.method !== 'GET') {
          response.writeHead(405, { Allow: 'GET' });
          response.end();
          return;
        }

        response.writeHead(200, {
          'Content-Type': 'application/json'
        });

        response.end(JSON.stringify({ status: 'ok' }));
        return;
      }

      if (!['GET', 'HEAD'].includes(request.method)) {
        response.writeHead(405, { Allow: 'GET, HEAD' });
        response.end();
        return;
      }

      const requestedPath = url.pathname === '/'
        ? 'index.html'
        : decodeURIComponent(url.pathname.slice(1));

      const filePath = path.resolve(root, requestedPath);
      const relativePath = path.relative(root, filePath);

      if (
        relativePath.startsWith('..') ||
        path.isAbsolute(relativePath)
      ) {
        response.writeHead(403);
        response.end('Forbidden');
        return;
      }

      const content = await readFile(filePath);
      const contentType =
        MIME_TYPES[path.extname(filePath).toLowerCase()] ||
        'application/octet-stream';

      response.writeHead(200, {
        'Content-Type': contentType
      });

      response.end(request.method === 'HEAD' ? undefined : content);
    } catch (error) {
      const statusCode = error.code === 'ENOENT' ? 404 : 500;

      response.writeHead(statusCode, {
        'Content-Type': 'text/plain; charset=utf-8'
      });

      response.end(
        statusCode === 404 ? 'Not Found' : 'Internal Server Error'
      );
    }
  };
}