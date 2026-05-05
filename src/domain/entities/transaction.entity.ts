/** Describes the origin of a transaction. */
export type TransactionType = 'DEPOSIT' | 'TRANSFER'

/** Immutable record of a completed financial movement. */
export type Transaction = {
  id: string
  type: TransactionType
  amount: number
  /** Source account. `null` for deposits (no origin account). */
  fromAccountId: string | null
  toAccountId: string | null
  createdAt: Date
}
