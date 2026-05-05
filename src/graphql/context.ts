import { verify } from 'hono/jwt'
import type { YogaInitialContext } from 'graphql-yoga'
import { CreateUserUseCase } from '../domain/use-cases/create-user.usecase'
import { AuthenticateUserUseCase } from '../domain/use-cases/authenticate-user.usecase'
import { CreateDepositUseCase } from '../domain/use-cases/create-deposit.usecase'
import { TransferFundsUseCase } from '../domain/use-cases/transfer-funds.usecase'
import { PrismaUserRepository } from '../infrastructure/repositories/prisma-user.repository'
import { PrismaAccountRepository } from '../infrastructure/repositories/prisma-account.repository'
import { PrismaTransactionRepository } from '../infrastructure/repositories/prisma-transaction.repository'

export type AppContext = {
  userId: string | null
  createUser: CreateUserUseCase
  authenticateUser: AuthenticateUserUseCase
  createDeposit: CreateDepositUseCase
  transferFunds: TransferFundsUseCase
}

const userRepo = new PrismaUserRepository()
const accountRepo = new PrismaAccountRepository()
const transactionRepo = new PrismaTransactionRepository()

const jwtSecret = process.env.JWT_SECRET ?? 'change-me'

const createUserUseCase = new CreateUserUseCase(userRepo, accountRepo)
const authenticateUserUseCase = new AuthenticateUserUseCase(userRepo, jwtSecret)
const createDepositUseCase = new CreateDepositUseCase(accountRepo, transactionRepo)
const transferFundsUseCase = new TransferFundsUseCase(userRepo, accountRepo, transactionRepo)

export async function buildContext(initialContext: YogaInitialContext): Promise<AppContext> {
  const authHeader = initialContext.request.headers.get('Authorization')
  let userId: string | null = null

  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7)
    try {
      const payload = await verify(token, jwtSecret, 'HS256')
      userId = payload.sub as string
    } catch {
      // invalid token — userId stays null
    }
  }

  return {
    userId,
    createUser: createUserUseCase,
    authenticateUser: authenticateUserUseCase,
    createDeposit: createDepositUseCase,
    transferFunds: transferFundsUseCase,
  }
}
