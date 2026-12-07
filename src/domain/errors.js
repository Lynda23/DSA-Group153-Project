export class AppError extends Error {
  constructor(message, code, statusCode = 400) {
    super(message);

    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;

    Error.captureStackTrace?.(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message = 'The request contains invalid data.') {
    super(message, 'VALIDATION', 400);
  }
}

export class UnauthenticatedError extends AppError {
  constructor(message = 'Authentication is required.') {
    super(message, 'UNAUTHENTICATED', 401);
  }
}

export class PaymentDeclinedError extends AppError {
  constructor(message = 'Payment was declined.') {
    super(message, 'PAYMENT_DECLINED', 402);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'You are not allowed to perform this action.') {
    super(message, 'FORBIDDEN', 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'The requested resource was not found.') {
    super(message, 'NOT_FOUND', 404);
  }
}

export class SoldOutError extends AppError {
  constructor(message = 'No tickets are currently available.') {
    super(message, 'SOLD_OUT', 409);
  }
}

export class InvalidStateError extends AppError {
  constructor(message = 'The resource is in an invalid state.') {
    super(message, 'INVALID_STATE', 409);
  }
}

export class InvalidTransitionError extends AppError {
  constructor(message = 'This status transition is not allowed.') {
    super(message, 'INVALID_TRANSITION', 409);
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