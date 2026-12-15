import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { v7 as uuidv7 } from 'uuid'

import { user } from './auth'
import type { DeviceRequestStatus } from './device-requests'

// pedido de uma conta user para virar maintainer. Um pending por conta
// (conferido na action). O admin aceita (o cargo muda junto) ou recusa com
// motivo; mesmos status e mesmo response do pedido de device
const maintainerRequests = pgTable(
  'maintainer_requests',
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    userId: uuid()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    message: text(),
    status: text().$type<DeviceRequestStatus>().default('pending').notNull(),
    response: text(),
    reviewedBy: uuid().references(() => user.id, { onDelete: 'set null' }),
    reviewedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('maintainer_requests_userId_idx').on(table.userId),
    index('maintainer_requests_status_idx').on(table.status),
  ],
)

export { maintainerRequests }
