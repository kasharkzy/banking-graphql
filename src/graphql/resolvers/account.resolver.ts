import { GraphQLError } from 'graphql'
import type { AppContext } from '../context'
import { PrismaTransactionRepository } from '../../infrastructure/repositories/prisma-transaction.repository'
import { PrismaAccountRepository } from '../../infrastructure/repositories/prisma-account.repository'

const transactionRepo = new PrismaTransactionRepository()
const accountRepo = new PrismaAccountRepository()

function requireAuth(ctx: AppContext): string {
  if (!ctx.userId) throw new GraphQLError('Not authenticated', { extensions: { code: 'UNAUTHENTICATED' } })
  return ctx.userId
}

export const accountResolvers = {
  Query: {
    myAccount: async (_: unknown, __: unknown, ctx: AppContext) => {
      const userId = requireAuth(ctx)
      const account = await accountRepo.findByUserId(userId)
      if (!account) throw new GraphQLError('Account not found')
      const transactions = await transactionRepo.findByAccountId(account.id)
      return {
        ...account,
        createdAt: account.createdAt.toISOString(),
        transactions: transactions.map((t) => ({
          ...t,
          createdAt: t.createdAt.toISOString(),
        })),
      }
    },
  },
  Mutation: {
    deposit: async (_: unknown, args: { amount: number }, ctx: AppContext) => {
      const userId = requireAuth(ctx)
      const account = await ctx.createDeposit.execute({ userId, amount: args.amount })
      const transactions = await transactionRepo.findByAccountId(account.id)
      return {
        ...account,
        createdAt: account.createdAt.toISOString(),
        transactions: transactions.map((t) => ({
          ...t,
          createdAt: t.createdAt.toISOString(),
        })),
      }
    },
  },
}
