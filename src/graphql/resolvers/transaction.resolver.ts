import type { AppContext } from '../context';
import { UnauthenticatedException, toGraphQLException } from '../../shared/exceptions';

export const transactionResolvers = {
  Mutation: {
    transfer: async (_: unknown, args: { toUserId: string; amount: number }, ctx: AppContext) => {
      try {
        if (!ctx.userId) throw new UnauthenticatedException();
        const transaction = await ctx.transferFunds.execute({
          fromUserId: ctx.userId,
          toUserId: args.toUserId,
          amount: args.amount,
        });
        return { ...transaction, createdAt: transaction.createdAt.toISOString() };
      } catch (error) {
        toGraphQLException(error);
      }
    },
  },
};
