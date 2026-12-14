import { createInsertSchema } from 'drizzle-orm/zod'
import type { z } from 'zod'

import { roms } from '@/db/schema'

import { optionalUrl, requiredText, slug } from './fields'

// status da ROM fica de fora: só o admin altera (etapa do catálogo)
const romFormSchema = createInsertSchema(roms, {
  name: requiredText('Name', 100),
  slug,
  website: optionalUrl,
  sourceRepo: optionalUrl,
}).pick({ name: true, slug: true, website: true, sourceRepo: true })

type RomFormInput = z.input<typeof romFormSchema>
type RomFormData = z.output<typeof romFormSchema>

export { type RomFormData, type RomFormInput, romFormSchema }
