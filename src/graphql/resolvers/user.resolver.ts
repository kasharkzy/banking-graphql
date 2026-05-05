import type { AppContext } from '../context';
import {
  UnauthenticatedException,
  NotFoundException,
  toGraphQLException,
} from '../../shared/exceptions';

export const userResolvers = {
  Query: {
    me: async (_: unknown, __: unknown, ctx: AppContext) => {
      if (!ctx.userId) throw new UnauthenticatedException();
      const user = await ctx.userRepo.findById(ctx.userId);
      if (!user) throw new NotFoundException('User');
      return { ...user, createdAt: user.createdAt.toISOString() };
    },
  },
  Mutation: {
    createUser: async (
      _: unknown,
      args: { name: string; email: string; password: string },
      ctx: AppContext,
    ) => {
      try {
        const user = await ctx.createUser.execute(args);
        return { ...user, createdAt: user.createdAt.toISOString() };
      } catch (error) {
        toGraphQLException(error);
      }
    },

    login: async (_: unknown, args: { email: string; password: string }, ctx: AppContext) => {
      try {
        const result = await ctx.authenticateUser.execute(args);
        return {
          token: result.token,
          user: { ...result.user, createdAt: result.user.createdAt.toISOString() },
        };
      } catch (error) {
        toGraphQLException(error);
      }
    },
  },
};
