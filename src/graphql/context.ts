import { verify } from 'hono/jwt';
import type { YogaInitialContext } from 'graphql-yoga';
import { CreateUserUseCase } from '../domain/use-cases/create-user.usecase';
import { AuthenticateUserUseCase } from '../domain/use-cases/authenticate-user.usecase';
import { CreateDepositUseCase } from '../domain/use-cases/create-deposit.usecase';
import { TransferFundsUseCase } from '../domain/use-cases/transfer-funds.usecase';
import { PrismaUserRepository } from '../infrastructure/repositories/prisma-user.repository';
import { PrismaAccountRepository } from '../infrastructure/repositories/prisma-account.repository';
import { PrismaTransactionRepository } from '../infrastructure/repositories/prisma-transaction.repository';
import type { UserRepository } from '../domain/ports/user.repository';
import type { AccountRepository } from '../domain/ports/account.repository';
import type { TransactionRepository } from '../domain/ports/transaction.repository';

/** Per-request GraphQL context available to all resolvers. */
export type AppContext = {
  userId: string | null;
  userRepo: UserRepository;
  accountRepo: AccountRepository;
  transactionRepo: TransactionRepository;
  createUser: CreateUserUseCase;
  authenticateUser: AuthenticateUserUseCase;
  createDeposit: CreateDepositUseCase;
  transferFunds: TransferFundsUseCase;
};

/** Dependencies injected into {@link buildContextFactory} to wire up use cases. */
export type ContextDeps = {
  userRepo: UserRepository;
  accountRepo: AccountRepository;
  transactionRepo: TransactionRepository;
  jwtSecret?: string;
};

/**
 * Returns a Yoga-compatible context builder with the provided repository
 * implementations already wired to their use cases.
 *
 * Inject in-memory repositories during testing to avoid hitting the database.
 */
export function buildContextFactory(deps: ContextDeps) {
  const jwtSecret = deps.jwtSecret ?? process.env.JWT_SECRET ?? 'change-me';

  const createUser = new CreateUserUseCase(deps.userRepo, deps.accountRepo);
  const authenticateUser = new AuthenticateUserUseCase(deps.userRepo, jwtSecret);
  const createDeposit = new CreateDepositUseCase(deps.accountRepo, deps.transactionRepo);
  const transferFunds = new TransferFundsUseCase(
    deps.userRepo,
    deps.accountRepo,
    deps.transactionRepo,
  );

  return async function buildContext(initialContext: YogaInitialContext): Promise<AppContext> {
    const authHeader = initialContext.request.headers.get('Authorization');
    let userId: string | null = null;

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      try {
        const payload = await verify(token, jwtSecret, 'HS256');
        userId = payload.sub as string;
      } catch {
        // Token verification failed; request continues without an authenticated user.
      }
    }

    return {
      userId,
      userRepo: deps.userRepo,
      accountRepo: deps.accountRepo,
      transactionRepo: deps.transactionRepo,
      createUser,
      authenticateUser,
      createDeposit,
      transferFunds,
    };
  };
}

const userRepo = new PrismaUserRepository();
const accountRepo = new PrismaAccountRepository();
const transactionRepo = new PrismaTransactionRepository();

export const buildContext = buildContextFactory({ userRepo, accountRepo, transactionRepo });
