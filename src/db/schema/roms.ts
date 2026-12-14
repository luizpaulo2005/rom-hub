import { pgTable, text } from 'drizzle-orm/pg-core'

import { approvalColumns } from './approval'

const romStatuses = ['active', 'paused', 'discontinued'] as const

type RomStatus = (typeof romStatuses)[number]

const roms = pgTable('roms', {
  ...approvalColumns,
  name: text().notNull().unique(),
  slug: text().notNull().unique(),
  website: text(),
  sourceRepo: text(),
  status: text().$type<RomStatus>().default('active').notNull(),
})

export { roms, romStatuses, type RomStatus }
