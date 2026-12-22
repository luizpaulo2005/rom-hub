import { createInsertSchema } from 'drizzle-orm/zod'
import { z } from 'zod'

import {
  projectDistributions,
  projects,
  projectStatuses,
  projectVisibilities,
} from '@/db/schema'

import { requiredText, slug } from './fields'

const reposSchema = z
  .array(
    z.object({
      label: requiredText('Label', 50),
      url: z
        .string()
        .trim()
        .pipe(z.httpUrl({ error: 'Enter a valid http(s) URL' }).max(300)),
    }),
  )
  .max(20, { error: 'At most 20 repositories' })

const projectFormSchema = createInsertSchema(projects, {
  deviceId: z.uuid({ error: 'Select a device' }),
  romId: z.uuid({ error: 'Select a ROM' }),
  name: requiredText('Name', 100),
  slug,
  repos: reposSchema,
  visibility: z.enum(projectVisibilities),
  status: z.enum(projectStatuses),
  distribution: z.enum(projectDistributions),
}).pick({
  deviceId: true,
  romId: true,
  name: true,
  slug: true,
  repos: true,
  visibility: true,
  status: true,
  distribution: true,
})

type ProjectFormInput = z.input<typeof projectFormSchema>
type ProjectFormData = z.output<typeof projectFormSchema>

export { type ProjectFormData, type ProjectFormInput, projectFormSchema }
