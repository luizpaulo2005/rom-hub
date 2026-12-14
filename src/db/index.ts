import { drizzle } from 'drizzle-orm/node-postgres'

import { relations } from '@/db/relations'
import { env } from '@/lib/env'

const db = drizzle(env.DATABASE_URL, {
  relations,
  logger: env.NODE_ENV === 'development' && true,
})

export { db }
