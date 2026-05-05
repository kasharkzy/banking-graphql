import type { Account } from '../entities/account.entity'

/** Port for persisting and retrieving bank accounts. */
export interface AccountRepository {
  /**
   * Creates a new account with a zero balance for the given user.
   * @param userId - Owner of the new account.
   */
  create(userId: string): Promise<Account>

  /**
   * Returns the account that belongs to the given user.
   * @returns `null` when the user has no account yet.
   */
  findByUserId(userId: string): Promise<Account | null>

  /**
   * Returns an account by its primary key.
   * @returns `null` when the account does not exist.
   */
  findById(id: string): Promise<Account | null>

  /**
   * Overwrites the account balance.
   * @param id - Account primary key.
   * @param newBalance - The new balance value (must be >= 0 by business rule).
   */
  updateBalance(id: string, newBalance: number): Promise<Account>
}
