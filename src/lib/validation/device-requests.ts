import { createInsertSchema } from 'drizzle-orm/zod'
import { z } from 'zod'

import { deviceRequests } from '@/db/schema'

import { codenamePattern } from './devices'
import { optionalText, requiredText } from './fields'

// mesmo formato do codename do catálogo, mas opcional
const optionalCodename = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(
    z.union([
      z.literal(''),
      z
        .string()
        .max(50, { error: 'Must have at most 50 characters' })
        .regex(codenamePattern, {
          error: 'Use lowercase letters, numbers, hyphens or underscores',
        }),
    ]),
  )
  .transform((value) => value || null)

const deviceRequestFormSchema = createInsertSchema(deviceRequests, {
  model: requiredText('Device', 100),
  codename: optionalCodename,
  message: optionalText(1000),
}).pick({ model: true, codename: true, message: true })

// aceitar: device do catálogo opcional ('' = nenhum) e recado opcional
const acceptRequestFormSchema = z.object({
  deviceId: z
    .union([z.literal(''), z.uuid()])
    .transform((value) => value || null),
  response: optionalText(500),
})

const rejectRequestFormSchema = z.object({
  response: requiredText('Reason', 500),
})

type DeviceRequestFormInput = z.input<typeof deviceRequestFormSchema>
type AcceptRequestFormInput = z.input<typeof acceptRequestFormSchema>
type RejectRequestFormInput = z.input<typeof rejectRequestFormSchema>

export {
  type AcceptRequestFormInput,
  acceptRequestFormSchema,
  type DeviceRequestFormInput,
  deviceRequestFormSchema,
  type RejectRequestFormInput,
  rejectRequestFormSchema,
}
