import { describe, it, expect, beforeEach } from 'vitest';
import bcrypt from 'bcryptjs';
import { faker } from '@faker-js/faker';
import { AuthenticateUserUseCase } from '../../src/domain/use-cases/authenticate-user.usecase';
import { InMemoryUserRepository } from '../helpers/mock-repositories';

describe('AuthenticateUserUseCase', () => {
  let userRepo: InMemoryUserRepository;
  let useCase: AuthenticateUserUseCase;
  const secret = faker.string.alphanumeric(32);
  const password = faker.internet.password({ length: 12 });
  const email = faker.internet.email();

  beforeEach(async () => {
    userRepo = new InMemoryUserRepository();
    useCase = new AuthenticateUserUseCase(userRepo, secret);
    const pwd = await bcrypt.hash(password, 10);
    await userRepo.create({ name: faker.person.fullName(), email, pwd });
  });

  it('returns token and user on valid credentials', async () => {
    const result = await useCase.execute({ email, password });
    expect(result.token).toBeTruthy();
    expect(result.user.email).toBe(email);
  });

  it('throws on wrong password', async () => {
    await expect(
      useCase.execute({ email, password: faker.internet.password({ length: 12 }) }),
    ).rejects.toThrow('Invalid credentials');
  });

  it('throws when user not found', async () => {
    await expect(useCase.execute({ email: faker.internet.email(), password })).rejects.toThrow(
      'Invalid credentials',
    );
  });
});
