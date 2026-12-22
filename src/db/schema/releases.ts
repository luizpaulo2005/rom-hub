import {
  bigint,
  date,
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'
import { v7 as uuidv7 } from 'uuid'

import { deviceVariants } from './devices'
import { projects } from './projects'

const releaseChannels = ['stable', 'beta'] as const
const releaseStatuses = ['draft', 'published'] as const
const checkStatuses = ['works', 'partial', 'broken', 'untested'] as const

type ReleaseChannel = (typeof releaseChannels)[number]
type ReleaseStatus = (typeof releaseStatuses)[number]
type CheckStatus = (typeof checkStatuses)[number]

const releases = pgTable(
  'releases',
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    projectId: uuid()
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    versionTag: text().notNull(),
    androidVersion: text().notNull(),
    securityPatch: date({ mode: 'string' }),
    buildDate: date({ mode: 'string' }).notNull(),
    channel: text().$type<ReleaseChannel>().default('stable').notNull(),
    changelog: text().default('').notNull(),
    status: text().$type<ReleaseStatus>().default('draft').notNull(),
    // primeira vez que saiu de draft; não é limpo se voltar a draft
    publishedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    unique('releases_projectId_versionTag_unique').on(
      table.projectId,
      table.versionTag,
    ),
  ],
)

// variantes do device do project que a release suporta
const releaseVariants = pgTable(
  'release_variants',
  {
    releaseId: uuid()
      .notNull()
      .references(() => releases.id, { onDelete: 'cascade' }),
    variantId: uuid()
      .notNull()
      .references(() => deviceVariants.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({ columns: [table.releaseId, table.variantId] }),
    index('release_variants_variantId_idx').on(table.variantId),
  ],
)

// size em bytes. Os arquivos são regravados a cada save da release; a ordem
// da lista vem do id (uuid v7, gerado em sequência)
const releaseFiles = pgTable(
  'release_files',
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    releaseId: uuid()
      .notNull()
      .references(() => releases.id, { onDelete: 'cascade' }),
    name: text().notNull(),
    url: text().notNull(),
    mirrorUrl: text(),
    sha256: text(),
    size: bigint({ mode: 'number' }),
  },
  (table) => [index('release_files_releaseId_idx').on(table.releaseId)],
)

// o que funciona na release (Wi-Fi, câmera...). Release nova copia os checks
// da anterior como untested; a ordem vem do id (uuid v7), como nos arquivos
const releaseChecks = pgTable(
  'release_checks',
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    releaseId: uuid()
      .notNull()
      .references(() => releases.id, { onDelete: 'cascade' }),
    item: text().notNull(),
    status: text().$type<CheckStatus>().default('untested').notNull(),
    notes: text(),
  },
  (table) => [
    unique('release_checks_releaseId_item_unique').on(
      table.releaseId,
      table.item,
    ),
  ],
)

// 1 linha por visitante por dia (UTC). O visitorHash muda por release e por
// dia, então não liga as visitas da mesma pessoa
const releaseViews = pgTable(
  'release_views',
  {
    releaseId: uuid()
      .notNull()
      .references(() => releases.id, { onDelete: 'cascade' }),
    day: date({ mode: 'string' }).notNull(),
    visitorHash: text().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.releaseId, table.day, table.visitorHash] }),
  ],
)

export {
  checkStatuses,
  type CheckStatus,
  releaseChecks,
  type ReleaseChannel,
  releaseChannels,
  releaseFiles,
  releases,
  type ReleaseStatus,
  releaseStatuses,
  releaseVariants,
  releaseViews,
}
