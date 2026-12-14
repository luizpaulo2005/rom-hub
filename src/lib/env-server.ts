import { z } from 'zod'

const envSchema = z.object({
  ALLOW_REGISTRATION: z.boolean().default(false),
  BETTER_AUTH_SECRET: z.string().nonempty(),
  BETTER_AUTH_URL: z.url(),
  DATABASE_URL: z.url(),
})

const rawEnv = {
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
  DATABASE_URL: process.env.DATABASE_URL,
  ALLOW_REGISTRATION: process.env.ALLOW_REGISTRATION === 'true',
}

const envServer =
  process.env.NEXT_PHASE === 'phase-production-build'
    ? (rawEnv as unknown as z.infer<typeof envSchema>)
    : envSchema.parse(rawEnv)

export { envServer }
