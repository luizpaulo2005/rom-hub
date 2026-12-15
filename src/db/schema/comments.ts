import {
  type AnyPgColumn,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { v7 as uuidv7 } from 'uuid'

import { user } from './auth'
import { projects } from './projects'
import { releases } from './releases'

// comentário da thread do project (releaseId null) ou da thread de uma
// release. Resposta só de comentário raiz (1 nível). Apagar é soft delete: o
// corpo é limpo e as respostas ficam
const comments = pgTable(
  'comments',
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    authorId: uuid().references(() => user.id, { onDelete: 'set null' }),
    projectId: uuid()
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    releaseId: uuid().references(() => releases.id, { onDelete: 'cascade' }),
    parentId: uuid().references((): AnyPgColumn => comments.id, {
      onDelete: 'cascade',
    }),
    body: text().notNull(),
    editedAt: timestamp({ withTimezone: true }),
    deletedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('comments_projectId_releaseId_idx').on(
      table.projectId,
      table.releaseId,
    ),
    index('comments_authorId_createdAt_idx').on(
      table.authorId,
      table.createdAt,
    ),
  ],
)

export { comments }
