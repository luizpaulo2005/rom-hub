import { defaultStatements } from 'better-auth/plugins/admin/access'

const statement = {
  ...defaultStatements,
  catalog: ['submit', 'review', 'update'],
  project: ['create', 'update', 'delete'],
  deviceRequest: ['create', 'review'],
  maintainerRequest: ['create', 'review'],
  comment: ['create', 'moderate'],
  bugReport: ['create'],
  notice: ['create', 'update', 'delete'],
  auditLog: ['list'],
} as const

export { statement }
