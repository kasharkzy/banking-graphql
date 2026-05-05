import type { AccountRepository } from '../../domain/ports/account.repository'
import type { Account } from '../../domain/entities/account.entity'
import { prisma } from '../prisma/client'

export class PrismaAccountRepository implements AccountRepository {
  async create(userId: string): Promise<Account> {
    return prisma.account.create({ data: { userId, balance: 0 } })
  }

  async findByUserId(userId: string): Promise<Account | null> {
    return prisma.account.findUnique({ where: { userId } })
  }

  async findById(id: string): Promise<Account | null> {
    return prisma.account.findUnique({ where: { id } })
  }

  async updateBalance(id: string, newBalance: number): Promise<Account> {
    return prisma.account.update({ where: { id }, data: { balance: newBalance } })
  }
}
