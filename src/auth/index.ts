import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2'
import { betterAuth } from 'better-auth'
import { admin, username } from 'better-auth/plugins'
import { eq } from 'drizzle-orm'
import { v7 as uuidv7 } from 'uuid'

import { db } from '@/db'
import * as schema from '@/db/schema'
import { envServer } from '@/lib/env-server'

import { ac } from './access-control'
import { roles } from './roles'
import { sessionConfig } from './session'
import { usernamePattern } from './username'

// usa o login do GitHub como username quando ele é válido e está livre;
// senão fica vazio e o usuário escolhe outro em /choose-username
// o name fica com o padrão do provider: nome do GitHub ou, sem ele, o login
const githubUsername = async (login: string) => {
  const candidate = login.toLowerCase()

  if (!usernamePattern.test(candidate)) return {}

  const [taken] = await db
    .select({ id: schema.user.id })
    .from(schema.user)
    .where(eq(schema.user.username, candidate))
    .limit(1)

  return taken ? {} : { username: candidate, displayUsername: login }
}

const auth = betterAuth({
  secret: envServer.BETTER_AUTH_SECRET,
  baseURL: envServer.BETTER_AUTH_URL,
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  session: sessionConfig,
  emailAndPassword: {
    enabled: true,
    disableSignUp: !envServer.ALLOW_REGISTRATION,
  },
  socialProviders: {
    github: {
      clientId: envServer.GITHUB_CLIENT_ID,
      clientSecret: envServer.GITHUB_CLIENT_SECRET,
      disableSignUp: !envServer.ALLOW_REGISTRATION,
      mapProfileToUser: (profile) => githubUsername(profile.login),
    },
  },
  plugins: [
    username({
      immutableUsername: true,
    }),
    admin({
      ac,
      roles,
      defaultRole: 'user',
      adminRoles: ['admin'],
    }),
  ],
  advanced: {
    database: {
      generateId: () => uuidv7(),
    },
    useSecureCookies: envServer.BETTER_AUTH_URL?.startsWith('https://'),
    // o app só escuta em 127.0.0.1 atrás do túnel do Cloudflare, então o
    // header é confiável; o x-forwarded-for pode vir com 2 IPs e virar null
    ipAddress: {
      ipAddressHeaders: ['cf-connecting-ip'],
    },
  },
})

export { auth }
