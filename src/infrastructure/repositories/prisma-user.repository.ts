import type { UserRepository } from '../../domain/ports/user.repository'
import type { User } from '../../domain/entities/user.entity'
import { prisma } from '../prisma/client'

export class PrismaUserRepository implements UserRepository {
  async create(data: { name: string; email: string; pwd: string }): Promise<User> {
    return prisma.user.create({ data })
  }

  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } })
  }

  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } })
  }
}
