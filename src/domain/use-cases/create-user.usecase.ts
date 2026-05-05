import bcrypt from 'bcryptjs'
import type { User } from '../entities/user.entity'
import type { UserRepository } from '../ports/user.repository'
import type { AccountRepository } from '../ports/account.repository'

type Input = { name: string; email: string; password: string }

export class CreateUserUseCase {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly accountRepo: AccountRepository,
  ) {}

  async execute(input: Input): Promise<User> {
    const existing = await this.userRepo.findByEmail(input.email)
    if (existing) throw new Error('Email already in use')

    const pwd = await bcrypt.hash(input.password, 10)
    const user = await this.userRepo.create({ name: input.name, email: input.email, pwd })
    await this.accountRepo.create(user.id)

    return user
  }
}
