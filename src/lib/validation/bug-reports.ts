import { createInsertSchema } from 'drizzle-orm/zod'
import { z } from 'zod'

import { bugReports } from '@/db/schema'

import { requiredText } from './fields'

// o select manda '' quando nenhuma variante foi escolhida
const bugReportFormSchema = createInsertSchema(bugReports, {
  releaseId: z.uuid(),
  variantId: z
    .union([z.literal(''), z.uuid()])
    .transform((value) => value || null),
  title: requiredText('Title', 150),
  description: z
    .string()
    .trim()
    .max(10000, { error: 'Description must have at most 10000 characters' }),
}).pick({ releaseId: true, variantId: true, title: true, description: true })

const duplicateReportFormSchema = z.object({
  bugId: z.uuid({ error: 'Select the existing bug' }),
})

const rejectReportFormSchema = z.object({
  rejectionReason: requiredText('Reason', 500),
})

type BugReportFormInput = z.input<typeof bugReportFormSchema>
type DuplicateReportFormInput = z.input<typeof duplicateReportFormSchema>
type RejectReportFormInput = z.input<typeof rejectReportFormSchema>

export {
  type BugReportFormInput,
  bugReportFormSchema,
  type DuplicateReportFormInput,
  duplicateReportFormSchema,
  type RejectReportFormInput,
  rejectReportFormSchema,
}
