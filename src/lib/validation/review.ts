import { createUpdateSchema } from 'drizzle-orm/zod'
import type { z } from 'zod'

import { brands } from '@/db/schema'

import { requiredText } from './fields'

// o rejectionReason é igual em todas as tabelas do catálogo (approvalColumns)
const rejectFormSchema = createUpdateSchema(brands, {
  rejectionReason: requiredText('Reason', 500),
})
  .pick({ rejectionReason: true })
  .required()

type RejectFormInput = z.input<typeof rejectFormSchema>

export { type RejectFormInput, rejectFormSchema }
