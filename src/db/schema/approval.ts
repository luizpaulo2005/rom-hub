import { text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { v7 as uuidv7 } from 'uuid'

import { user } from './auth'

const approvalStatuses = ['pending', 'approved', 'rejected'] as const

type ApprovalStatus = (typeof approvalStatuses)[number]

// só o autor edita, e só enquanto não foi aprovado
const editableStatuses: ApprovalStatus[] = ['pending', 'rejected']

// colunas comuns a todo item do catálogo: id, fluxo de aprovação e datas
const approvalColumns = {
  id: uuid()
    .primaryKey()
    .$defaultFn(() => uuidv7()),
  approvalStatus: text().$type<ApprovalStatus>().default('pending').notNull(),
  submittedBy: uuid().references(() => user.id, { onDelete: 'set null' }),
  reviewedBy: uuid().references(() => user.id, { onDelete: 'set null' }),
  reviewedAt: timestamp({ withTimezone: true }),
  rejectionReason: text(),
  createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp({ withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
}

export {
  approvalColumns,
  approvalStatuses,
  type ApprovalStatus,
  editableStatuses,
}
