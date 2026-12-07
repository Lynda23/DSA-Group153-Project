import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { handleApiRequest } from './routes.js';
import { AppError, ValidationError } from '../domain/errors.js';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

async function readJsonBody(request) {
  let rawBody = '';

  for await (const chunk of request) {
    rawBody += chunk;

    if (rawBody.length > 1_000_000) {
      throw new ValidationError('Request body is too large.');
    }
  }

  if (!rawBody.trim()) return {};

  try {
    return JSON.parse(rawBody);
  } catch {
    throw new ValidationError('Request body contains invalid JSON.');
  }
}

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8'
  });

  response.end(JSON.stringify(body));
}

export function createRequestHandler({
  publicDirectory,
  authService,
  eventService,
  bookingService
}) {
  const root = path.resolve(publicDirectory);

  return async function handleRequest(request, response) {
    try {
      const url = new URL(request.url, 'http://localhost');

      if (url.pathname === '/health') {
        if (request.method !== 'GET') {
          sendJson(response, 405, {
            error: {
              code: 'METHOD_NOT_ALLOWED',
              message: 'Method not allowed.'
            }
          });
          return;
        }

        sendJson(response, 200, { status: 'ok' });
        return;
      }

      if (url.pathname.startsWith('/api/')) {
        const body = ['POST', 'PUT', 'PATCH'].includes(request.method)
          ? await readJsonBody(request)
          : {};

        const result = await handleApiRequest({
          method: request.method,
          url,
          headers: request.headers,
          body,
          authService,
          eventService,
          bookingService
        });

        sendJson(response, result.statusCode, result.body);
        return;
      }

      if (!['GET', 'HEAD'].includes(request.method)) {
        sendJson(response, 405, {
          error: {
            code: 'METHOD_NOT_ALLOWED',
            message: 'Method not allowed.'
          }
        });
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
        sendJson(response, 403, {
          error: {
            code: 'FORBIDDEN',
            message: 'Access denied.'
          }
        });
        return;
      }

      const content = await readFile(filePath);
      const contentType =
        MIME_TYPES[path.extname(filePath).toLowerCase()] ||
        'application/octet-stream';

      response.writeHead(200, { 'Content-Type': contentType });
      response.end(request.method === 'HEAD' ? undefined : content);
    } catch (error) {
      const statusCode = error instanceof AppError
        ? error.statusCode
        : 500;

      sendJson(response, statusCode, {
        error: {
          code: error instanceof AppError ? error.code : 'INTERNAL_ERROR',
          message: error instanceof AppError
            ? error.message
            : 'An unexpected server error occurred.'
        }
      });
    }
  };
}