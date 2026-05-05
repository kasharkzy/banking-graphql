import { describe, it, expect, beforeEach } from 'vitest';
import { faker } from '@faker-js/faker';
import { createTestApp, gql } from '../helpers/test-app';
import type { Hono } from 'hono';

async function registerAndLogin(app: Hono, jwtSecret = 'test-secret') {
  const email = faker.internet.email();
  const password = faker.internet.password({ length: 12 });
  const name = faker.person.fullName();

  await gql(
    app,
    `mutation($n:String!,$e:String!,$p:String!){ createUser(name:$n,email:$e,password:$p){ id } }`,
    { n: name, e: email, p: password },
  );
  const loginResult = await gql(
    app,
    `mutation($e:String!,$p:String!){ login(email:$e,password:$p){ token user { id } } }`,
    { e: email, p: password },
  );
  const login = loginResult.data?.login as { token: string; user: { id: string } };
  return { token: login.token, userId: login.user.id };
}

describe('GraphQL — Account mutations (e2e)', () => {
  let app: Hono;
  let token: string;

  beforeEach(async () => {
    ({ app } = createTestApp());
    ({ token } = await registerAndLogin(app));
  });

  it('deposit increases account balance', async () => {
    const amount = 250.5;

    const result = await gql(
      app,
      `mutation Deposit($amount: Float!) {
        deposit(amount: $amount) {
          id balance transactions { id type amount }
        }
      }`,
      { amount },
      token,
    );

    expect(result.errors).toBeUndefined();
    const account = result.data?.deposit as {
      balance: number;
      transactions: Array<{ type: string; amount: number }>;
    };
    expect(account.balance).toBe(amount);
    expect(account.transactions).toHaveLength(1);
    expect(account.transactions[0].type).toBe('DEPOSIT');
  });

  it('deposit fails without auth', async () => {
    const result = await gql(app, `mutation { deposit(amount: 100) { id } }`);
    expect(result.errors).toBeDefined();
    expect(result.errors![0].message).toContain('Not authenticated');
  });

  it('transfer moves funds between accounts', async () => {
    const { app: freshApp } = createTestApp();
    const { token: aliceToken } = await registerAndLogin(freshApp);
    const { token: _bobToken, userId: bobId } = await registerAndLogin(freshApp);

    await gql(freshApp, `mutation { deposit(amount: 500) { id } }`, undefined, aliceToken);

    const result = await gql(
      freshApp,
      `mutation Transfer($toUserId: ID!, $amount: Float!) {
        transfer(toUserId: $toUserId, amount: $amount) {
          id type amount fromAccountId toAccountId
        }
      }`,
      { toUserId: bobId, amount: 100 },
      aliceToken,
    );

    expect(result.errors).toBeUndefined();
    const tx = result.data?.transfer as { type: string; amount: number };
    expect(tx.type).toBe('TRANSFER');
    expect(tx.amount).toBe(100);
  });
});
