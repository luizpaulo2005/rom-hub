import { adminAc } from 'better-auth/plugins/admin/access'

import { ac } from './access-control'

const pending = ac.newRole({})

const user = ac.newRole({
  deviceRequest: ['create'],
})

// project update/delete do maintainer vale só para os próprios projects:
// o dono é conferido no servidor, o cargo só libera a ação
const maintainer = ac.newRole({
  catalog: ['submit'],
  project: ['create', 'update', 'delete'],
  deviceRequest: ['create'],
})

const admin = ac.newRole({
  ...adminAc.statements,
  catalog: ['submit', 'review', 'update'],
  project: ['create', 'update', 'delete'],
  deviceRequest: ['create', 'review'],
  notice: ['create', 'update', 'delete'],
})

const roles = { pending, user, maintainer, admin }

export { roles }
