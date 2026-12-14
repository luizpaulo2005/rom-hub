import { defineConfig } from 'drizzle-kit'

import { envServer as env } from '@/lib/env-server'

export default defineConfig({
  dialect: 'postgresql',
  dbCredentials: {
    url: env.DATABASE_URL,
  },
  out: './src/db/migrations',
  schema: './src/db/schema/index.ts',
})
