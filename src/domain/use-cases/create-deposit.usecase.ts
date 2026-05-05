import type { Account } from '../entities/account.entity'
import type { AccountRepository } from '../ports/account.repository'
import type { TransactionRepository } from '../ports/transaction.repository'

type Input = { userId: string; amount: number }

export class CreateDepositUseCase {
  constructor(
    private readonly accountRepo: AccountRepository,
    private readonly transactionRepo: TransactionRepository,
  ) {}

  async execute(input: Input): Promise<Account> {
    if (input.amount <= 0) throw new Error('Amount must be positive')

    const account = await this.accountRepo.findByUserId(input.userId)
    if (!account) throw new Error('Account not found')

    const updated = await this.accountRepo.updateBalance(account.id, account.balance + input.amount)

    await this.transactionRepo.create({
      type: 'DEPOSIT',
      amount: input.amount,
      toAccountId: account.id,
    })

    return updated
  }
}
