import { describe, it, expect, beforeEach } from 'vitest';
import { faker } from '@faker-js/faker';
import { createTestApp, gql } from '../helpers/test-app';
import type { Hono } from 'hono';

describe('GraphQL — User mutations (e2e)', () => {
  let app: Hono;

  beforeEach(() => {
    ({ app } = createTestApp());
  });

  it('createUser returns the new user', async () => {
    const name = faker.person.fullName();
    const email = faker.internet.email();
    const password = faker.internet.password({ length: 12 });

    const result = await gql(
      app,
      `mutation CreateUser($name: String!, $email: String!, $password: String!) {
        createUser(name: $name, email: $email, password: $password) {
          id name email createdAt
        }
      }`,
      { name, email, password },
    );

    expect(result.errors).toBeUndefined();
    expect(result.data?.createUser).toMatchObject({ name, email });
  });

  it('createUser fails on duplicate email', async () => {
    const email = faker.internet.email();
    const vars = { name: faker.person.fullName(), email, password: faker.internet.password() };

    await gql(
      app,
      `mutation($name:String!,$email:String!,$password:String!){ createUser(name:$name,email:$email,password:$password){ id } }`,
      vars,
    );
    const result = await gql(
      app,
      `mutation($name:String!,$email:String!,$password:String!){ createUser(name:$name,email:$email,password:$password){ id } }`,
      vars,
    );

    expect(result.errors).toBeDefined();
    expect(result.errors![0].message).toContain('Email already in use');
  });

  it('login returns token and user', async () => {
    const email = faker.internet.email();
    const password = faker.internet.password({ length: 12 });
    await gql(
      app,
      `mutation($n:String!,$e:String!,$p:String!){ createUser(name:$n,email:$e,password:$p){ id } }`,
      { n: faker.person.fullName(), e: email, p: password },
    );

    const result = await gql(
      app,
      `mutation Login($email: String!, $password: String!) {
        login(email: $email, password: $password) {
          token
          user { id email }
        }
      }`,
      { email, password },
    );

    expect(result.errors).toBeUndefined();
    expect(typeof result.data?.login).toBe('object');
    const login = result.data?.login as { token: string; user: { email: string } };
    expect(login.token).toBeTruthy();
    expect(login.user.email).toBe(email);
  });

  it('login fails with wrong password', async () => {
    const email = faker.internet.email();
    await gql(
      app,
      `mutation($n:String!,$e:String!,$p:String!){ createUser(name:$n,email:$e,password:$p){ id } }`,
      { n: faker.person.fullName(), e: email, p: 'correct-password' },
    );

    const result = await gql(
      app,
      `mutation($e:String!,$p:String!){ login(email:$e,password:$p){ token } }`,
      { e: email, p: 'wrong-password' },
    );

    expect(result.errors).toBeDefined();
    expect(result.errors![0].message).toContain('Invalid credentials');
  });
});
