import { z } from 'zod'

const envSchema = z.object({
  ALLOW_REGISTRATION: z.boolean().default(false),
  BETTER_AUTH_SECRET: z.string().nonempty(),
  BETTER_AUTH_URL: z.url(),
  // /ready do metrics do cloudflared (ex.: http://127.0.0.1:6903/ready);
  // sem ela, o /status não mostra o túnel
  CLOUDFLARED_READY_URL: z.url().optional(),
  DATABASE_URL: z.url(),
  GITHUB_CLIENT_ID: z.string().nonempty(),
  GITHUB_CLIENT_SECRET: z.string().nonempty(),
})

const rawEnv = {
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
  CLOUDFLARED_READY_URL: process.env.CLOUDFLARED_READY_URL || undefined,
  DATABASE_URL: process.env.DATABASE_URL,
  GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET,
  ALLOW_REGISTRATION: process.env.ALLOW_REGISTRATION === 'true',
}

const envServer =
  process.env.NEXT_PHASE === 'phase-production-build'
    ? (rawEnv as unknown as z.infer<typeof envSchema>)
    : envSchema.parse(rawEnv)

export { envServer }
