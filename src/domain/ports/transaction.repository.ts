import type { Transaction, TransactionType } from '../entities/transaction.entity'

export type CreateTransactionDTO = {
  type: TransactionType
  amount: number
  fromAccountId?: string
  toAccountId: string
}

export interface TransactionRepository {
  create(data: CreateTransactionDTO): Promise<Transaction>
  findByAccountId(accountId: string): Promise<Transaction[]>
}
