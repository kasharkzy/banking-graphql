import { GraphQLError } from 'graphql'
import type { AppContext } from '../context'

export const userResolvers = {
  Query: {
    me: async (_: unknown, __: unknown, ctx: AppContext) => {
      if (!ctx.userId) throw new GraphQLError('Not authenticated', { extensions: { code: 'UNAUTHENTICATED' } })
      const { PrismaUserRepository } = await import('../../infrastructure/repositories/prisma-user.repository')
      const user = await new PrismaUserRepository().findById(ctx.userId)
      if (!user) throw new GraphQLError('User not found')
      return { ...user, createdAt: user.createdAt.toISOString() }
    },
  },
  Mutation: {
    createUser: async (
      _: unknown,
      args: { name: string; email: string; password: string },
      ctx: AppContext,
    ) => {
      const user = await ctx.createUser.execute(args)
      return { ...user, createdAt: user.createdAt.toISOString() }
    },

    login: async (
      _: unknown,
      args: { email: string; password: string },
      ctx: AppContext,
    ) => {
      const result = await ctx.authenticateUser.execute(args)
      return {
        token: result.token,
        user: { ...result.user, createdAt: result.user.createdAt.toISOString() },
      }
    },
  },
}
