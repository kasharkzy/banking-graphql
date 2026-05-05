import { describe, it, expect, beforeEach } from 'vitest';
import { faker } from '@faker-js/faker';
import { CreateUserUseCase } from '../../src/domain/use-cases/create-user.usecase';
import { InMemoryUserRepository, InMemoryAccountRepository } from '../helpers/mock-repositories';

describe('CreateUserUseCase', () => {
  let userRepo: InMemoryUserRepository;
  let accountRepo: InMemoryAccountRepository;
  let useCase: CreateUserUseCase;

  beforeEach(() => {
    userRepo = new InMemoryUserRepository();
    accountRepo = new InMemoryAccountRepository();
    useCase = new CreateUserUseCase(userRepo, accountRepo);
  });

  it('creates user and account', async () => {
    const input = {
      name: faker.person.fullName(),
      email: faker.internet.email(),
      password: faker.internet.password({ length: 12 }),
    };

    const user = await useCase.execute(input);

    expect(user.name).toBe(input.name);
    expect(user.email).toBe(input.email);
    expect(user.pwd).not.toBe(input.password);

    const account = await accountRepo.findByUserId(user.id);
    expect(account).not.toBeNull();
    expect(account!.balance).toBe(0);
  });

  it('throws on duplicate email', async () => {
    const email = faker.internet.email();
    await useCase.execute({
      name: faker.person.fullName(),
      email,
      password: faker.internet.password(),
    });

    await expect(
      useCase.execute({
        name: faker.person.fullName(),
        email,
        password: faker.internet.password(),
      }),
    ).rejects.toThrow('Email already in use');
  });
});
