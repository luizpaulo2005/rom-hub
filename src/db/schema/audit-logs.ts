import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { v7 as uuidv7 } from 'uuid'

import { user } from './auth'

const auditActions = [
  'user.role_change',
  'project.delete',
  'release.delete',
  'bug.delete',
  'notice.delete',
  'comment.moderate',
] as const

type AuditAction = (typeof auditActions)[number]

// registro de mudanças de cargo, exclusões e moderação, só para admin. O alvo
// não tem FK (quase sempre já foi apagado): o summary guarda o que ele era,
// legível sem join. Quem fez vira null se a conta for apagada
const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    actorId: uuid().references(() => user.id, { onDelete: 'set null' }),
    action: text().$type<AuditAction>().notNull(),
    targetId: uuid(),
    summary: text().notNull(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('audit_logs_actorId_idx').on(table.actorId)],
)

export { type AuditAction, auditActions, auditLogs }
