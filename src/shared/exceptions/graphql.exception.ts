import { GraphQLError } from 'graphql';

export type ErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'BAD_REQUEST'
  | 'INTERNAL_SERVER_ERROR';

/** Base class for all typed GraphQL exceptions. Extends `GraphQLError` with a mandatory error code. */
export class GraphQLException extends GraphQLError {
  constructor(message: string, code: ErrorCode) {
    super(message, { extensions: { code } });
    this.name = 'GraphQLException';
  }
}

/**
 * Thrown when a request requires authentication but no valid token was provided.
 * Maps to HTTP 401 / GraphQL extension code `UNAUTHENTICATED`.
 */
export class UnauthenticatedException extends GraphQLException {
  constructor(message = 'Not authenticated') {
    super(message, 'UNAUTHENTICATED');
    this.name = 'UnauthenticatedException';
  }
}

/**
 * Thrown when an authenticated user attempts an action they are not allowed to perform.
 * Maps to HTTP 403 / GraphQL extension code `FORBIDDEN`.
 */
export class ForbiddenException extends GraphQLException {
  constructor(message = 'Forbidden') {
    super(message, 'FORBIDDEN');
    this.name = 'ForbiddenException';
  }
}

/**
 * Thrown when a requested resource does not exist.
 * Maps to HTTP 404 / GraphQL extension code `NOT_FOUND`.
 *
 * @param resource - Human-readable resource name (e.g. `'User'`, `'Account'`).
 *                   Appended as `"<resource> not found"` in the error message.
 */
export class NotFoundException extends GraphQLException {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 'NOT_FOUND');
    this.name = 'NotFoundException';
  }
}

/**
 * Thrown when the request conflicts with the current system state (e.g. duplicate email).
 * Maps to HTTP 409 / GraphQL extension code `CONFLICT`.
 */
export class ConflictException extends GraphQLException {
  constructor(message: string) {
    super(message, 'CONFLICT');
    this.name = 'ConflictException';
  }
}

/**
 * Thrown when input data violates a business rule (e.g. negative amount, insufficient balance).
 * Maps to HTTP 400 / GraphQL extension code `BAD_REQUEST`.
 */
export class BadRequestException extends GraphQLException {
  constructor(message: string) {
    super(message, 'BAD_REQUEST');
    this.name = 'BadRequestException';
  }
}

/**
 * Thrown for unhandled or unexpected errors that should not expose internal details.
 * Maps to HTTP 500 / GraphQL extension code `INTERNAL_SERVER_ERROR`.
 */
export class InternalServerException extends GraphQLException {
  constructor(message = 'Internal server error') {
    super(message, 'INTERNAL_SERVER_ERROR');
    this.name = 'InternalServerException';
  }
}
