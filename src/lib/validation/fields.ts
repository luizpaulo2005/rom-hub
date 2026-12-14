import { z } from 'zod'

import { slugPattern } from '@/lib/slug'

// o input manda '' quando vazio; o banco guarda null
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Must have at most ${max} characters` })
    .transform((value) => value || null)

const optionalUrl = z
  .string()
  .trim()
  .pipe(
    z.union([
      z.literal(''),
      z.httpUrl({ error: 'Enter a valid http(s) URL' }).max(300, {
        error: 'Must have at most 300 characters',
      }),
    ]),
  )
  .transform((value) => value || null)

const requiredText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .nonempty({ error: `${label} is required` })
    .max(max, { error: `${label} must have at most ${max} characters` })

const slug = z
  .string()
  .trim()
  .nonempty({ error: 'Slug is required' })
  .max(100, { error: 'Slug must have at most 100 characters' })
  .regex(slugPattern, {
    error: 'Use lowercase letters, numbers and single hyphens',
  })

export { optionalText, optionalUrl, requiredText, slug }
