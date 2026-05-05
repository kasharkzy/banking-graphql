import { describe, it, expect, beforeEach } from 'vitest';
import { faker } from '@faker-js/faker';
import { CreateDepositUseCase } from '../../src/domain/use-cases/create-deposit.usecase';
import {
  InMemoryAccountRepository,
  InMemoryTransactionRepository,
} from '../helpers/mock-repositories';

describe('CreateDepositUseCase', () => {
  let accountRepo: InMemoryAccountRepository;
  let transactionRepo: InMemoryTransactionRepository;
  let useCase: CreateDepositUseCase;
  const userId = faker.database.mongodbObjectId();

  beforeEach(async () => {
    accountRepo = new InMemoryAccountRepository();
    transactionRepo = new InMemoryTransactionRepository();
    useCase = new CreateDepositUseCase(accountRepo, transactionRepo);
    await accountRepo.create(userId);
  });

  it('updates balance and creates a DEPOSIT transaction', async () => {
    const amount = faker.number.float({ min: 10, max: 1000, fractionDigits: 2 });
    const account = await useCase.execute({ userId, amount });

    expect(account.balance).toBe(amount);

    const txs = await transactionRepo.findByAccountId(account.id);
    expect(txs).toHaveLength(1);
    expect(txs[0].type).toBe('DEPOSIT');
    expect(txs[0].amount).toBe(amount);
  });

  it('accumulates multiple deposits', async () => {
    const first = faker.number.float({ min: 10, max: 500, fractionDigits: 2 });
    const second = faker.number.float({ min: 10, max: 500, fractionDigits: 2 });

    await useCase.execute({ userId, amount: first });
    const account = await useCase.execute({ userId, amount: second });

    expect(account.balance).toBeCloseTo(first + second, 2);
  });

  it('throws on zero amount', async () => {
    await expect(useCase.execute({ userId, amount: 0 })).rejects.toThrow('Amount must be positive');
  });

  it('throws on negative amount', async () => {
    const amount = faker.number.float({ min: -1000, max: -1, fractionDigits: 2 });
    await expect(useCase.execute({ userId, amount })).rejects.toThrow('Amount must be positive');
  });
});
