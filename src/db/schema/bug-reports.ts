import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { v7 as uuidv7 } from 'uuid'

import { user } from './auth'
import { bugs } from './bugs'
import { deviceVariants } from './devices'
import { releases } from './releases'

const bugReportStatuses = [
  'pending',
  'accepted',
  'rejected',
  'duplicate',
] as const

type BugReportStatus = (typeof bugReportStatuses)[number]

// bug reportado por quem é de fora numa release pública. O dono do project
// faz a triagem: accepted cria o bug (bugId = bug criado, e é a origem dele),
// duplicate liga a um bug existente (bugId) e rejected guarda o motivo
const bugReports = pgTable(
  'bug_reports',
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    reporterId: uuid().references(() => user.id, { onDelete: 'set null' }),
    releaseId: uuid()
      .notNull()
      .references(() => releases.id, { onDelete: 'cascade' }),
    variantId: uuid().references(() => deviceVariants.id, {
      onDelete: 'set null',
    }),
    title: text().notNull(),
    description: text().default('').notNull(),
    status: text().$type<BugReportStatus>().default('pending').notNull(),
    bugId: uuid().references(() => bugs.id, { onDelete: 'set null' }),
    rejectionReason: text(),
    reviewedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('bug_reports_reporterId_createdAt_idx').on(
      table.reporterId,
      table.createdAt,
    ),
    index('bug_reports_releaseId_idx').on(table.releaseId),
    index('bug_reports_bugId_idx').on(table.bugId),
  ],
)

export { type BugReportStatus, bugReports, bugReportStatuses }
