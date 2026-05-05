import type { TransactionRepository, CreateTransactionDTO } from '../../domain/ports/transaction.repository'
import type { Transaction } from '../../domain/entities/transaction.entity'
import { prisma } from '../prisma/client'

export class PrismaTransactionRepository implements TransactionRepository {
  async create(data: CreateTransactionDTO): Promise<Transaction> {
    return prisma.transaction.create({
      data: {
        type: data.type,
        amount: data.amount,
        fromAccountId: data.fromAccountId ?? null,
        toAccountId: data.toAccountId,
      },
    }) as Promise<Transaction>
  }

  async findByAccountId(accountId: string): Promise<Transaction[]> {
    return prisma.transaction.findMany({
      where: {
        OR: [{ fromAccountId: accountId }, { toAccountId: accountId }],
      },
      orderBy: { createdAt: 'desc' },
    }) as Promise<Transaction[]>
  }
}
