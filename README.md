# banking-graphql

A GraphQL banking API built with Hono, GraphQL Yoga and Prisma, following a clean architecture with isolated domain logic and injectable repositories.

---

## Stack

| Layer | Technology |
|---|---|
| Runtime | [Bun](https://bun.sh) |
| HTTP server | [Hono](https://hono.dev) |
| GraphQL server | [GraphQL Yoga](https://the-guild.dev/graphql/yoga-server) |
| Database | MongoDB (via [Prisma](https://www.prisma.io)) |
| Testing | [Vitest](https://vitest.dev) + in-memory repositories |
| Linting / Formatting | [Biome](https://biomejs.dev) |
| Language | TypeScript (strict) |

---

## Architecture

The project follows a **ports and adapters** structure — domain logic knows nothing about HTTP, GraphQL or databases.

```
src/
├── domain/
│   ├── entities/          # Plain TypeScript types (User, Account, Transaction)
│   ├── ports/             # Repository interfaces (the "ports")
│   └── use-cases/         # Business logic; depends only on ports and entities
│
├── graphql/
│   ├── context.ts         # Per-request context wiring use cases to resolvers
│   ├── schema.ts          # GraphQL SDL + schema assembly
│   └── resolvers/         # Thin resolver layer; delegates to use cases
│
├── infrastructure/
│   └── repositories/      # Prisma implementations of the repository ports
│
├── shared/
│   └── exceptions/        # Typed GraphQL exception classes + domain error mapper
│
└── main.ts                # Entry point — starts Hono + Bun.serve
```

---

## Domain use cases

| Use case | Description |
|---|---|
| `CreateUserUseCase` | Registers a new user and creates an associated account with zero balance |
| `AuthenticateUserUseCase` | Validates credentials and returns a signed HS256 JWT |
| `CreateDepositUseCase` | Credits funds to the authenticated user's account |
| `TransferFundsUseCase` | Moves funds from one user's account to another atomically |

---

## GraphQL API

The single endpoint is `POST /graphql` (also `GET` for the GraphiQL playground).

### Queries

```graphql
# Returns the authenticated user's profile
me: User!

# Returns the authenticated user's account and transaction history
myAccount: Account!
```

### Mutations

```graphql
# Register a new user
createUser(name: String!, email: String!, password: String!): User!

# Obtain a JWT token
login(email: String!, password: String!): AuthPayload!

# Deposit funds into own account
deposit(amount: Float!): Account!

# Transfer funds to another user
transfer(toUserId: ID!, amount: Float!): Transaction!
```

### Authentication

Pass the JWT returned by `login` as a Bearer token:

```
Authorization: Bearer <token>
```

---

## Getting started

### Prerequisites

- [Bun](https://bun.sh) ≥ 1.0
- MongoDB with a replica set (required by Prisma's MongoDB connector)

### Setup

```bash
# Install dependencies
bun install

# Copy environment variables
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET

# Push Prisma schema to MongoDB
bun run db:push

# Start in development (watch mode)
bun run dev
```

The GraphQL playground is available at `http://localhost:3000/graphql`.

### Docker

A `docker-compose.yml` is included to spin up a local MongoDB replica set:

```bash
docker-compose up -d
```

---

## Testing

Tests are run with **Vitest** across two projects that execute in parallel workers.

```bash
# All tests
bun run test

# Unit tests only (domain use cases — no database)
bun run test:unit

# E2E tests only (GraphQL HTTP layer — in-memory repositories)
bun run test:e2e

# With coverage report (HTML + lcov in ./coverage)
bun run test:cov

# Watch mode
bun run test:watch
```

### Test strategy

- **Unit tests** (`tests/use-cases/`) — exercise each use case in isolation using in-memory repository implementations. Fast and deterministic.
- **E2E tests** (`tests/e2e/`) — send real GraphQL HTTP requests through the full Hono + Yoga stack, with in-memory repositories substituted for Prisma. No database required.

---

## Linting and formatting

```bash
# Lint
bun run lint

# Format (writes in place)
bun run format

# Lint + format + auto-fix
bun run check
```

---

## Environment variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | MongoDB connection string | — |
| `JWT_SECRET` | Secret used to sign and verify HS256 tokens | `change-me` |
| `PORT` | HTTP port | `3000` |
