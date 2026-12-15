import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { v7 as uuidv7 } from 'uuid'

import { projects } from './projects'
import { releases } from './releases'

const bugSeverities = ['low', 'medium', 'high'] as const

type BugSeverity = (typeof bugSeverities)[number]

// bug conhecido do project. Aberto numa release = encontrado nela ou antes e
// ainda não corrigido até ela (foundIn/fixedIn); sem fixedIn, segue aberto
const bugs = pgTable(
  'bugs',
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    projectId: uuid()
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    title: text().notNull(),
    description: text().default('').notNull(),
    severity: text().$type<BugSeverity>().default('medium').notNull(),
    foundInId: uuid().references(() => releases.id, { onDelete: 'set null' }),
    fixedInId: uuid().references(() => releases.id, { onDelete: 'set null' }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index('bugs_projectId_idx').on(table.projectId)],
)

export { bugs, type BugSeverity, bugSeverities }
