import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2'
import { betterAuth } from 'better-auth'
import { admin, username } from 'better-auth/plugins'
import { v7 as uuidv7 } from 'uuid'

import { db } from '@/db'
import * as schema from '@/db/schema'
import { envServer } from '@/lib/env-server'

import { ac } from './access-control'
import { roles } from './roles'
import { sessionConfig } from './session'

const auth = betterAuth({
  secret: envServer.BETTER_AUTH_SECRET,
  baseURL: envServer.BETTER_AUTH_URL,
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  session: sessionConfig,
  emailAndPassword: {
    enabled: true,
    disableSignUp: !envServer.ALLOW_REGISTRATION,
  },
  plugins: [
    username({
      immutableUsername: true,
    }),
    admin({
      ac,
      roles,
      defaultRole: 'pending',
      adminRoles: ['admin'],
    }),
  ],
  advanced: {
    database: {
      generateId: () => uuidv7(),
    },
    useSecureCookies: envServer.BETTER_AUTH_URL?.startsWith('https://'),
    trustedProxyHeaders: true,
  },
})

export { auth }
