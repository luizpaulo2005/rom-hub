import { pgTable, text } from 'drizzle-orm/pg-core'

import { approvalColumns } from './approval'

const brands = pgTable('brands', {
  ...approvalColumns,
  name: text().notNull().unique(),
  slug: text().notNull().unique(),
})

export { brands }
