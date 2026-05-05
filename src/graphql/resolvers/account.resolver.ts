import type { AppContext } from '../context';
import {
  UnauthenticatedException,
  NotFoundException,
  toGraphQLException,
} from '../../shared/exceptions';

function requireAuth(ctx: AppContext): string {
  if (!ctx.userId) throw new UnauthenticatedException();
  return ctx.userId;
}

export const accountResolvers = {
  Query: {
    myAccount: async (_: unknown, __: unknown, ctx: AppContext) => {
      const userId = requireAuth(ctx);
      const account = await ctx.accountRepo.findByUserId(userId);
      if (!account) throw new NotFoundException('Account');
      const transactions = await ctx.transactionRepo.findByAccountId(account.id);
      return {
        ...account,
        createdAt: account.createdAt.toISOString(),
        transactions: transactions.map((t) => ({
          ...t,
          createdAt: t.createdAt.toISOString(),
        })),
      };
    },
  },
  Mutation: {
    deposit: async (_: unknown, args: { amount: number }, ctx: AppContext) => {
      try {
        const userId = requireAuth(ctx);
        const account = await ctx.createDeposit.execute({ userId, amount: args.amount });
        const transactions = await ctx.transactionRepo.findByAccountId(account.id);
        return {
          ...account,
          createdAt: account.createdAt.toISOString(),
          transactions: transactions.map((t) => ({
            ...t,
            createdAt: t.createdAt.toISOString(),
          })),
        };
      } catch (error) {
        toGraphQLException(error);
      }
    },
  },
};
