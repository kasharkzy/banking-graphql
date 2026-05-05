import { GraphQLError } from 'graphql'
import type { AppContext } from '../context'

export const transactionResolvers = {
  Mutation: {
    transfer: async (
      _: unknown,
      args: { toUserId: string; amount: number },
      ctx: AppContext,
    ) => {
      if (!ctx.userId) throw new GraphQLError('Not authenticated', { extensions: { code: 'UNAUTHENTICATED' } })
      const transaction = await ctx.transferFunds.execute({
        fromUserId: ctx.userId,
        toUserId: args.toUserId,
        amount: args.amount,
      })
      return { ...transaction, createdAt: transaction.createdAt.toISOString() }
    },
  },
}
