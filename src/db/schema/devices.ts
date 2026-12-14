import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'

import { approvalColumns } from './approval'
import { brands } from './brands'

type Spec = { group: string; label: string; value: string }

const devices = pgTable(
  'devices',
  {
    ...approvalColumns,
    brandId: uuid()
      .notNull()
      .references(() => brands.id, { onDelete: 'restrict' }),
    marketName: text().notNull(),
    codename: text().notNull().unique(),
    soc: text(),
    releaseYear: integer(),
    launchAndroid: text(),
    lastOfficialAndroid: text(),
    specs: jsonb().$type<Spec[]>().default([]).notNull(),
  },
  (table) => [index('devices_brandId_idx').on(table.brandId)],
)

const deviceVariants = pgTable(
  'device_variants',
  {
    ...approvalColumns,
    deviceId: uuid()
      .notNull()
      .references(() => devices.id, { onDelete: 'cascade' }),
    model: text().notNull(),
    region: text(),
    notes: text(),
  },
  (table) => [
    index('device_variants_deviceId_idx').on(table.deviceId),
    unique('device_variants_deviceId_model_unique').on(
      table.deviceId,
      table.model,
    ),
  ],
)

export { devices, deviceVariants, type Spec }
