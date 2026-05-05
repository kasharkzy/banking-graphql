import { GraphQLError } from 'graphql';
import {
  BadRequestException,
  ConflictException,
  InternalServerException,
  NotFoundException,
  UnauthenticatedException,
} from './graphql.exception';

/**
 * Converts any thrown value into a typed {@link GraphQLException} and re-throws it.
 *
 * - `GraphQLError` instances pass through unchanged.
 * - Plain `Error` instances are mapped to the appropriate typed exception based on
 *   their message (see {@link mapDomainError}).
 * - Non-error values become an {@link InternalServerException}.
 */
export function toGraphQLException(error: unknown): never {
  if (error instanceof GraphQLError) throw error;

  if (error instanceof Error) {
    throw mapDomainError(error.message);
  }

  throw new InternalServerException();
}

/**
 * Translates well-known domain error messages to typed GraphQL exceptions.
 * Falls back to {@link InternalServerException} for unrecognised messages.
 */
function mapDomainError(message: string): GraphQLError {
  const notFound: Record<string, string> = {
    'Account not found': 'Account',
    'User not found': 'User',
    'Destination user not found': 'Destination user',
    'Sender account not found': 'Sender account',
    'Destination account not found': 'Destination account',
  };

  if (notFound[message]) return new NotFoundException(notFound[message]);

  const conflict: string[] = ['Email already in use'];
  if (conflict.includes(message)) return new ConflictException(message);

  const badRequest: string[] = [
    'Amount must be positive',
    'Insufficient balance',
    'Cannot transfer to yourself',
  ];
  if (badRequest.includes(message)) return new BadRequestException(message);

  const unauthenticated: string[] = ['Invalid credentials'];
  if (unauthenticated.includes(message)) return new UnauthenticatedException(message);

  return new InternalServerException(message);
}
