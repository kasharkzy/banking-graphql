import { faker } from '@faker-js/faker'
import type { User } from '../../src/domain/entities/user.entity'
import type { Account } from '../../src/domain/entities/account.entity'
import type { Transaction } from '../../src/domain/entities/transaction.entity'
import type { UserRepository } from '../../src/domain/ports/user.repository'
import type { AccountRepository } from '../../src/domain/ports/account.repository'
import type { TransactionRepository, CreateTransactionDTO } from '../../src/domain/ports/transaction.repository'

export function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: faker.database.mongodbObjectId(),
    name: faker.person.fullName(),
    email: faker.internet.email(),
    pwd: faker.internet.password({ length: 60 }),
    createdAt: faker.date.past(),
    ...overrides,
  }
}

export function makeAccount(userId: string, overrides: Partial<Account> = {}): Account {
  return {
    id: faker.database.mongodbObjectId(),
    userId,
    balance: faker.number.float({ min: 0, max: 10000, fractionDigits: 2 }),
    createdAt: faker.date.past(),
    ...overrides,
  }
}

export class InMemoryUserRepository implements UserRepository {
  users: User[] = []

  async create(data: { name: string; email: string; pwd: string }): Promise<User> {
    const user: User = { id: faker.database.mongodbObjectId(), ...data, createdAt: new Date() }
    this.users.push(user)
    return user
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.users.find((u) => u.email === email) ?? null
  }

  async findById(id: string): Promise<User | null> {
    return this.users.find((u) => u.id === id) ?? null
  }
}

export class InMemoryAccountRepository implements AccountRepository {
  accounts: Account[] = []

  async create(userId: string): Promise<Account> {
    const account: Account = {
      id: faker.database.mongodbObjectId(),
      userId,
      balance: 0,
      createdAt: new Date(),
    }
    this.accounts.push(account)
    return account
  }

  async findByUserId(userId: string): Promise<Account | null> {
    return this.accounts.find((a) => a.userId === userId) ?? null
  }

  async findById(id: string): Promise<Account | null> {
    return this.accounts.find((a) => a.id === id) ?? null
  }

  async updateBalance(id: string, newBalance: number): Promise<Account> {
    const account = this.accounts.find((a) => a.id === id)
    if (!account) throw new Error('Account not found')
    account.balance = newBalance
    return account
  }
}

export class InMemoryTransactionRepository implements TransactionRepository {
  transactions: Transaction[] = []

  async create(data: CreateTransactionDTO): Promise<Transaction> {
    const tx: Transaction = {
      id: faker.database.mongodbObjectId(),
      type: data.type,
      amount: data.amount,
      fromAccountId: data.fromAccountId ?? null,
      toAccountId: data.toAccountId,
      createdAt: new Date(),
    }
    this.transactions.push(tx)
    return tx
  }

  async findByAccountId(accountId: string): Promise<Transaction[]> {
    return this.transactions.filter(
      (t) => t.fromAccountId === accountId || t.toAccountId === accountId,
    )
  }
}
