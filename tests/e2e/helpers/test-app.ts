import { Hono } from 'hono';
import { createYoga } from 'graphql-yoga';
import { schema } from '../../../src/graphql/schema';
import { buildContextFactory } from '../../../src/graphql/context';
import {
  InMemoryUserRepository,
  InMemoryAccountRepository,
  InMemoryTransactionRepository,
} from '../../helpers/mock-repositories';

export function createTestApp(jwtSecret = 'test-secret') {
  const userRepo = new InMemoryUserRepository();
  const accountRepo = new InMemoryAccountRepository();
  const transactionRepo = new InMemoryTransactionRepository();

  const buildContext = buildContextFactory({ userRepo, accountRepo, transactionRepo, jwtSecret });

  const yoga = createYoga({ schema, context: buildContext, maskedErrors: false });

  const app = new Hono();
  app.on(['GET', 'POST', 'OPTIONS'], '/graphql', (c) => yoga.handle(c.req.raw, {}));

  return { app, repos: { userRepo, accountRepo, transactionRepo } };
}

export async function gql(
  app: Hono,
  query: string,
  variables?: Record<string, unknown>,
  token?: string,
) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await app.request('/graphql', {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });

  return res.json() as Promise<{
    data?: Record<string, unknown>;
    errors?: Array<{ message: string }>;
  }>;
}
