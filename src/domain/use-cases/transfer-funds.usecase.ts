import type { Transaction } from '../entities/transaction.entity'
import type { AccountRepository } from '../ports/account.repository'
import type { TransactionRepository } from '../ports/transaction.repository'
import type { UserRepository } from '../ports/user.repository'

type Input = { fromUserId: string; toUserId: string; amount: number }

export class TransferFundsUseCase {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly accountRepo: AccountRepository,
    private readonly transactionRepo: TransactionRepository,
  ) {}

  async execute(input: Input): Promise<Transaction> {
    if (input.amount <= 0) throw new Error('Amount must be positive')
    if (input.fromUserId === input.toUserId) throw new Error('Cannot transfer to yourself')

    const toUser = await this.userRepo.findById(input.toUserId)
    if (!toUser) throw new Error('Destination user not found')

    const fromAccount = await this.accountRepo.findByUserId(input.fromUserId)
    if (!fromAccount) throw new Error('Sender account not found')

    const toAccount = await this.accountRepo.findByUserId(input.toUserId)
    if (!toAccount) throw new Error('Destination account not found')

    if (fromAccount.balance < input.amount) throw new Error('Insufficient balance')

    await this.accountRepo.updateBalance(fromAccount.id, fromAccount.balance - input.amount)
    await this.accountRepo.updateBalance(toAccount.id, toAccount.balance + input.amount)

    return this.transactionRepo.create({
      type: 'TRANSFER',
      amount: input.amount,
      fromAccountId: fromAccount.id,
      toAccountId: toAccount.id,
    })
  }
}
