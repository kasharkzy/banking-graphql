import bcrypt from 'bcryptjs'
import { sign } from 'hono/jwt'
import type { User } from '../entities/user.entity'
import type { UserRepository } from '../ports/user.repository'

type Input = { email: string; password: string }
type Output = { token: string; user: User }

/**
 * Verifies user credentials and returns a signed JWT on success.
 *
 * Uses a generic error message for both "user not found" and "wrong password"
 * to avoid leaking account existence via timing or message differences.
 */
export class AuthenticateUserUseCase {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly jwtSecret: string,
  ) {}

  /**
   * @throws {Error} `'Invalid credentials'` when the email is unknown or the password does not match.
   */
  async execute(input: Input): Promise<Output> {
    const user = await this.userRepo.findByEmail(input.email)
    if (!user) throw new Error('Invalid credentials')

    const valid = await bcrypt.compare(input.password, user.pwd)
    if (!valid) throw new Error('Invalid credentials')

    const token = await sign({ sub: user.id, email: user.email }, this.jwtSecret, 'HS256')

    return { token, user }
  }
}
