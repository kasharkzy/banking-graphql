import { Hono } from 'hono'
import { createYoga } from 'graphql-yoga'
import { schema } from './graphql/schema'
import { buildContext } from './graphql/context'

const yoga = createYoga({ schema, context: buildContext })

const app = new Hono()

app.on(['GET', 'POST', 'OPTIONS'], '/graphql', (c) => yoga.handle(c.req.raw, {}))

app.get('/', (c) => c.json({ status: 'ok', endpoint: '/graphql' }))

const port = Number(process.env.PORT) || 3000

Bun.serve({ port, fetch: app.fetch })

console.log(`Server running at http://localhost:${port}/graphql`)
