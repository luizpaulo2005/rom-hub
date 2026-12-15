import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { v7 as uuidv7 } from 'uuid'

import { user } from './auth'
import { devices } from './devices'

const deviceRequestStatuses = ['pending', 'accepted', 'rejected'] as const

type DeviceRequestStatus = (typeof deviceRequestStatuses)[number]

// pedido de suporte a um device, feito por qualquer conta. O admin aceita
// (opcionalmente ligando a um device aprovado do catálogo) ou recusa com
// motivo; o response é o recado do admin para quem pediu
const deviceRequests = pgTable(
  'device_requests',
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    userId: uuid()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    model: text().notNull(),
    codename: text(),
    message: text(),
    status: text().$type<DeviceRequestStatus>().default('pending').notNull(),
    deviceId: uuid().references(() => devices.id, { onDelete: 'set null' }),
    response: text(),
    reviewedBy: uuid().references(() => user.id, { onDelete: 'set null' }),
    reviewedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('device_requests_userId_idx').on(table.userId),
    index('device_requests_status_idx').on(table.status),
  ],
)

export { type DeviceRequestStatus, deviceRequests, deviceRequestStatuses }
