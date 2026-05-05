import type { User } from '../entities/user.entity'

/** Port for persisting and retrieving users. */
export interface UserRepository {
  /**
   * Creates a new user record.
   * @param data - User fields; `pwd` must be a pre-hashed password.
   */
  create(data: { name: string; email: string; pwd: string }): Promise<User>

  /**
   * Looks up a user by their unique email address.
   * @returns `null` when no user exists with the given email.
   */
  findByEmail(email: string): Promise<User | null>

  /**
   * Looks up a user by their primary key.
   * @returns `null` when the user does not exist.
   */
  findById(id: string): Promise<User | null>
}
