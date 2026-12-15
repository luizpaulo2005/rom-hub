import { createInsertSchema } from 'drizzle-orm/zod'
import { z } from 'zod'

import { devices, deviceVariants } from '@/db/schema'

import { optionalText, requiredText } from './fields'

const codenamePattern = /^[a-z0-9_-]+$/

// o input de ano é texto: '' vira null, senão precisa ser um ano de 4 dígitos
const optionalYear = z
  .string()
  .trim()
  .pipe(
    z.union([
      z.literal(''),
      z.string().regex(/^(19|20)\d{2}$/, { error: 'Enter a 4-digit year' }),
    ]),
  )
  .transform((value) => (value ? Number(value) : null))

// linha sem valor é descartada ao salvar; com valor, seção e rótulo são
// obrigatórios
const specsSchema = z
  .array(
    z
      .object({
        group: z.string().trim().max(50, { error: 'At most 50 characters' }),
        label: z.string().trim().max(50, { error: 'At most 50 characters' }),
        value: z.string().trim().max(200, { error: 'At most 200 characters' }),
      })
      .superRefine((spec, ctx) => {
        if (!spec.value) return
        if (!spec.group) {
          ctx.addIssue({
            code: 'custom',
            path: ['group'],
            message: 'Section is required',
          })
        }
        if (!spec.label) {
          ctx.addIssue({
            code: 'custom',
            path: ['label'],
            message: 'Label is required',
          })
        }
      }),
  )
  .max(100, { error: 'At most 100 spec rows' })
  .transform((specs) => specs.filter((spec) => spec.value))

const variantFormSchema = createInsertSchema(deviceVariants, {
  model: requiredText('Model', 50),
  region: optionalText(50),
  notes: optionalText(500),
}).pick({ model: true, region: true, notes: true })

// o model é único dentro do device; compara sem diferenciar caixa
const variantsSchema = z
  .array(variantFormSchema)
  .max(30, { error: 'At most 30 variants' })
  .superRefine((variants, ctx) => {
    const seen = new Set<string>()

    variants.forEach(({ model }, index) => {
      const key = model.toLowerCase()

      if (seen.has(key)) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'model'],
          message: 'Duplicate model',
        })
      }
      seen.add(key)
    })
  })

const deviceFormSchema = createInsertSchema(devices, {
  brandId: z.uuid({ error: 'Select a brand' }),
  marketName: requiredText('Market name', 100),
  codename: requiredText('Codename', 50).toLowerCase().regex(codenamePattern, {
    error: 'Use lowercase letters, numbers, hyphens or underscores',
  }),
  soc: optionalText(100),
  releaseYear: optionalYear,
  launchAndroid: optionalText(20),
  lastOfficialAndroid: optionalText(20),
  specs: specsSchema,
})
  .pick({
    brandId: true,
    marketName: true,
    codename: true,
    soc: true,
    releaseYear: true,
    launchAndroid: true,
    lastOfficialAndroid: true,
    specs: true,
  })
  .extend({ variants: variantsSchema })

// variante avulsa, para um device já aprovado
const standaloneVariantFormSchema = variantFormSchema.extend({
  deviceId: z.uuid({ error: 'Select a device' }),
})

type DeviceFormInput = z.input<typeof deviceFormSchema>
type DeviceFormData = z.output<typeof deviceFormSchema>
type VariantFormInput = z.input<typeof standaloneVariantFormSchema>
type VariantFormData = z.output<typeof standaloneVariantFormSchema>

export {
  codenamePattern,
  type DeviceFormData,
  type DeviceFormInput,
  deviceFormSchema,
  standaloneVariantFormSchema,
  type VariantFormData,
  type VariantFormInput,
}
