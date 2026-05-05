import { describe, it, expect, beforeEach } from 'vitest';
import { faker } from '@faker-js/faker';
import { TransferFundsUseCase } from '../../src/domain/use-cases/transfer-funds.usecase';
import {
  InMemoryUserRepository,
  InMemoryAccountRepository,
  InMemoryTransactionRepository,
} from '../helpers/mock-repositories';

describe('TransferFundsUseCase', () => {
  let userRepo: InMemoryUserRepository;
  let accountRepo: InMemoryAccountRepository;
  let transactionRepo: InMemoryTransactionRepository;
  let useCase: TransferFundsUseCase;
  let aliceId: string;
  let bobId: string;
  const initialBalance = 500;

  beforeEach(async () => {
    userRepo = new InMemoryUserRepository();
    accountRepo = new InMemoryAccountRepository();
    transactionRepo = new InMemoryTransactionRepository();
    useCase = new TransferFundsUseCase(userRepo, accountRepo, transactionRepo);

    const alice = await userRepo.create({
      name: faker.person.fullName(),
      email: faker.internet.email(),
      pwd: faker.internet.password(),
    });
    const bob = await userRepo.create({
      name: faker.person.fullName(),
      email: faker.internet.email(),
      pwd: faker.internet.password(),
    });
    aliceId = alice.id;
    bobId = bob.id;

    const aliceAcc = await accountRepo.create(aliceId);
    await accountRepo.updateBalance(aliceAcc.id, initialBalance);
    await accountRepo.create(bobId);
  });

  it('transfers funds and creates a TRANSFER transaction', async () => {
    const amount = faker.number.float({ min: 10, max: 200, fractionDigits: 2 });
    const tx = await useCase.execute({ fromUserId: aliceId, toUserId: bobId, amount });

    expect(tx.type).toBe('TRANSFER');
    expect(tx.amount).toBe(amount);

    const aliceAcc = await accountRepo.findByUserId(aliceId);
    const bobAcc = await accountRepo.findByUserId(bobId);
    expect(aliceAcc!.balance).toBeCloseTo(initialBalance - amount, 2);
    expect(bobAcc!.balance).toBeCloseTo(amount, 2);
  });

  it('throws on insufficient balance', async () => {
    const amount = initialBalance + faker.number.float({ min: 1, max: 100, fractionDigits: 2 });
    await expect(useCase.execute({ fromUserId: aliceId, toUserId: bobId, amount })).rejects.toThrow(
      'Insufficient balance',
    );
  });

  it('throws on self-transfer', async () => {
    await expect(
      useCase.execute({ fromUserId: aliceId, toUserId: aliceId, amount: 10 }),
    ).rejects.toThrow('Cannot transfer to yourself');
  });

  it('throws on non-positive amount', async () => {
    await expect(
      useCase.execute({ fromUserId: aliceId, toUserId: bobId, amount: 0 }),
    ).rejects.toThrow('Amount must be positive');
  });

  it('throws when destination user does not exist', async () => {
    await expect(
      useCase.execute({
        fromUserId: aliceId,
        toUserId: faker.database.mongodbObjectId(),
        amount: 10,
      }),
    ).rejects.toThrow('Destination user not found');
  });
});
