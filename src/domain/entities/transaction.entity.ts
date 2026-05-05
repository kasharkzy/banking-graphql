export type TransactionType = 'DEPOSIT' | 'TRANSFER'

export type Transaction = {
  id: string
  type: TransactionType
  amount: number
  fromAccountId: string | null
  toAccountId: string | null
  createdAt: Date
}
