import { createInsertSchema } from 'drizzle-orm/zod'
import type { z } from 'zod'

import { brands } from '@/db/schema'

import { requiredText, slug } from './fields'

const brandFormSchema = createInsertSchema(brands, {
  name: requiredText('Name', 100),
  slug,
}).pick({ name: true, slug: true })

type BrandFormInput = z.input<typeof brandFormSchema>
type BrandFormData = z.output<typeof brandFormSchema>

export { type BrandFormData, type BrandFormInput, brandFormSchema }
