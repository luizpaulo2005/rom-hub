import z from 'zod'

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  NEXT_PUBLIC_TIMEZONE: z.string().refine((timeZone) => {
    try {
      Intl.DateTimeFormat('en-US', { timeZone })
      return true
    } catch {
      return false
    }
  }, 'Invalid IANA time zone'),
})

const rawEnv = {
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_TIMEZONE: process.env.NEXT_PUBLIC_TIMEZONE,
}

const env = envSchema.parse(rawEnv)

export { env }
