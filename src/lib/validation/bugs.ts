import { createInsertSchema } from 'drizzle-orm/zod'
import { z } from 'zod'

import { bugs, bugSeverities } from '@/db/schema'

import { requiredText } from './fields'

// o select manda '' quando "Not fixed yet"
const optionalReleaseId = z
  .union([z.literal(''), z.uuid()])
  .transform((value) => value || null)

const bugFormSchema = createInsertSchema(bugs, {
  projectId: z.uuid({ error: 'Select a project' }),
  title: requiredText('Title', 150),
  description: z
    .string()
    .trim()
    .max(10000, { error: 'Description must have at most 10000 characters' }),
  severity: z.enum(bugSeverities),
  foundInId: z.uuid({ error: 'Select the release where it was found' }),
  fixedInId: optionalReleaseId,
})
  .pick({
    projectId: true,
    title: true,
    description: true,
    severity: true,
    foundInId: true,
    fixedInId: true,
  })
  .refine((bug) => bug.fixedInId !== bug.foundInId, {
    path: ['fixedInId'],
    error: 'A bug cannot be fixed in the release where it was found',
  })

// "Mark as fixed" na página pública: só a release da correção
const markFixedFormSchema = z.object({
  fixedInId: z.uuid({ error: 'Select the release with the fix' }),
})

type BugFormInput = z.input<typeof bugFormSchema>
type BugFormData = z.output<typeof bugFormSchema>
type MarkFixedFormInput = z.input<typeof markFixedFormSchema>

export {
  type BugFormData,
  type BugFormInput,
  bugFormSchema,
  type MarkFixedFormInput,
  markFixedFormSchema,
}
