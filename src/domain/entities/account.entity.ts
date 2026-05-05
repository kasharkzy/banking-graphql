/** Bank account owned by a single user. Each user has exactly one account. */
export type Account = {
  id: string
  userId: string
  /** Current balance in the account's default currency. Always >= 0. */
  balance: number
  createdAt: Date
}
