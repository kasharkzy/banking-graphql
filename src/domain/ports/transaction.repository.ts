import type { Transaction, TransactionType } from '../entities/transaction.entity'

/** Data required to record a new transaction. */
export type CreateTransactionDTO = {
  type: TransactionType
  amount: number
  /** Source account ID. Omit for deposits (no origin account). */
  fromAccountId?: string
  toAccountId: string
}

/** Port for persisting and querying transaction history. */
export interface TransactionRepository {
  /** Records a new transaction and returns the persisted entity. */
  create(data: CreateTransactionDTO): Promise<Transaction>

  /** Returns all transactions where the account is either sender or receiver. */
  findByAccountId(accountId: string): Promise<Transaction[]>
}
