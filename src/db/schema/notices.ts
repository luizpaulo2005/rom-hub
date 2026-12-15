import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { v7 as uuidv7 } from 'uuid'

import { user } from './auth'

const noticeSeverities = ['info', 'maintenance', 'warning', 'critical'] as const

type NoticeSeverity = (typeof noticeSeverities)[number]

// aviso do admin. Ativo entre startsAt e endsAt (sem endsAt, até ser
// encerrado). Regra 8: warning e critical ativos viram banner em todas as
// páginas; pinned fica no topo do /status
const notices = pgTable(
  'notices',
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    title: text().notNull(),
    body: text().default('').notNull(),
    severity: text().$type<NoticeSeverity>().default('info').notNull(),
    startsAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    endsAt: timestamp({ withTimezone: true }),
    pinned: boolean().default(false).notNull(),
    createdBy: uuid().references(() => user.id, { onDelete: 'set null' }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('notices_startsAt_endsAt_idx').on(table.startsAt, table.endsAt),
  ],
)

export { notices, type NoticeSeverity, noticeSeverities }
