import { createSchema } from 'graphql-yoga'
import { userResolvers } from './resolvers/user.resolver'
import { accountResolvers } from './resolvers/account.resolver'
import { transactionResolvers } from './resolvers/transaction.resolver'

const typeDefs = /* GraphQL */ `
  type User {
    id: ID!
    name: String!
    email: String!
    createdAt: String!
  }

  type Account {
    id: ID!
    balance: Float!
    userId: String!
    transactions: [Transaction!]!
    createdAt: String!
  }

  type Transaction {
    id: ID!
    type: TransactionType!
    amount: Float!
    fromAccountId: String
    toAccountId: String
    createdAt: String!
  }

  enum TransactionType {
    DEPOSIT
    TRANSFER
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    me: User!
    myAccount: Account!
  }

  type Mutation {
    createUser(name: String!, email: String!, password: String!): User!
    login(email: String!, password: String!): AuthPayload!
    deposit(amount: Float!): Account!
    transfer(toUserId: ID!, amount: Float!): Transaction!
  }
`

export const schema = createSchema({
  typeDefs,
  resolvers: {
    Query: {
      ...userResolvers.Query,
      ...accountResolvers.Query,
    },
    Mutation: {
      ...userResolvers.Mutation,
      ...accountResolvers.Mutation,
      ...transactionResolvers.Mutation,
    },
  },
})
