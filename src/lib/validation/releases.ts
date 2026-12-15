import { createInsertSchema } from 'drizzle-orm/zod'
import { z } from 'zod'

import { releaseChannels, releases, releaseStatuses } from '@/db/schema'

import { optionalUrl, requiredText } from './fields'

// <input type="date"> manda 'YYYY-MM-DD' ou '' quando vazio
const requiredDate = (label: string) =>
  z.iso.date({ error: `${label} is required` })

const optionalDate = z
  .union([z.literal(''), z.iso.date({ error: 'Enter a valid date' })])
  .transform((value) => value || null)

const optionalSha256 = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(
    z.union([
      z.literal(''),
      z.string().regex(/^[a-f0-9]{64}$/, { error: 'Enter a SHA-256 hex hash' }),
    ]),
  )
  .transform((value) => value || null)

// tamanho em bytes, digitado como texto; '' vira null
const optionalSize = z
  .string()
  .trim()
  .pipe(
    z.union([
      z.literal(''),
      z.string().regex(/^\d{1,15}$/, { error: 'Enter the size in bytes' }),
    ]),
  )
  .transform((value) => (value ? Number(value) : null))

const fileSchema = z.object({
  name: requiredText('File name', 200),
  url: z
    .string()
    .trim()
    .pipe(z.httpUrl({ error: 'Enter a valid http(s) URL' }).max(300)),
  mirrorUrl: optionalUrl,
  sha256: optionalSha256,
  size: optionalSize,
})

const releaseFormSchema = createInsertSchema(releases, {
  projectId: z.uuid({ error: 'Select a project' }),
  versionTag: requiredText('Version tag', 50).regex(/^\S+$/, {
    error: 'Version tag cannot have spaces',
  }),
  androidVersion: requiredText('Android version', 20),
  securityPatch: optionalDate,
  buildDate: requiredDate('Build date'),
  channel: z.enum(releaseChannels),
  status: z.enum(releaseStatuses),
  changelog: z
    .string()
    .trim()
    .max(20000, { error: 'Changelog must have at most 20000 characters' }),
})
  .pick({
    projectId: true,
    versionTag: true,
    androidVersion: true,
    securityPatch: true,
    buildDate: true,
    channel: true,
    status: true,
    changelog: true,
  })
  .extend({
    variantIds: z
      .array(z.uuid())
      .max(50)
      .transform((ids) => [...new Set(ids)]),
    files: z.array(fileSchema).max(20, { error: 'At most 20 files' }),
  })

type ReleaseFormInput = z.input<typeof releaseFormSchema>
type ReleaseFormData = z.output<typeof releaseFormSchema>

export { type ReleaseFormData, type ReleaseFormInput, releaseFormSchema }
