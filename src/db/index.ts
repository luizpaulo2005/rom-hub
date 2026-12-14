import { drizzle } from 'drizzle-orm/node-postgres'

import { relations } from '@/db/relations'
import { env } from '@/lib/env'
import { envServer } from '@/lib/env-server'

const db = drizzle(envServer.DATABASE_URL, {
  relations,
  logger: env.NODE_ENV === 'development' && true,
})

export { db }
