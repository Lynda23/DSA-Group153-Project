export class AppError extends Error {
  constructor(message, code, statusCode = 400) {
    super(message);

    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;

    Error.captureStackTrace?.(this, this.constructor);
  }
}

export class SoldOutError extends AppError {
  constructor(message = 'No tickets are currently available.') {
    super(message, 'SOLD_OUT', 409);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'The requested resource was not found.') {
    super(message, 'NOT_FOUND', 404);
  }
}

export class InvalidBookingError extends AppError {
  constructor(message = 'The booking request is invalid.') {
    super(message, 'INVALID_BOOKING', 400);
  }
}

export class AlreadyCancelledError extends AppError {
  constructor(message = 'This booking has already been cancelled.') {
    super(message, 'ALREADY_CANCELLED', 409);
  }
}