import bcrypt from 'bcryptjs'
import { sign } from 'hono/jwt'
import type { User } from '../entities/user.entity'
import type { UserRepository } from '../ports/user.repository'

type Input = { email: string; password: string }
type Output = { token: string; user: User }

export class AuthenticateUserUseCase {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly jwtSecret: string,
  ) {}

  async execute(input: Input): Promise<Output> {
    const user = await this.userRepo.findByEmail(input.email)
    if (!user) throw new Error('Invalid credentials')

    const valid = await bcrypt.compare(input.password, user.pwd)
    if (!valid) throw new Error('Invalid credentials')

    const token = await sign({ sub: user.id, email: user.email }, this.jwtSecret, 'HS256')

    return { token, user }
  }
}
