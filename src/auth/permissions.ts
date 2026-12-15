import { defaultStatements } from 'better-auth/plugins/admin/access'

const statement = {
  ...defaultStatements,
  catalog: ['submit', 'review', 'update'],
  project: ['create', 'update', 'delete'],
  deviceRequest: ['create', 'review'],
  comment: ['create', 'moderate'],
  notice: ['create', 'update', 'delete'],
} as const

export { statement }
