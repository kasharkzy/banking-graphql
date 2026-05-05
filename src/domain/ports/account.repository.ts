import type { Account } from '../entities/account.entity'

export interface AccountRepository {
  create(userId: string): Promise<Account>
  findByUserId(userId: string): Promise<Account | null>
  findById(id: string): Promise<Account | null>
  updateBalance(id: string, newBalance: number): Promise<Account>
}
