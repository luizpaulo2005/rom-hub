import { adminAc } from 'better-auth/plugins/admin/access'

import { ac } from './access-control'

const user = ac.newRole({
  deviceRequest: ['create'],
  comment: ['create'],
  bugReport: ['create'],
})

// project update/delete do maintainer vale só para os próprios projects:
// o dono é conferido no servidor, o cargo só libera a ação
// o dono do project também apaga comentários da própria thread (conferido no
// servidor); comment:moderate é para apagar em qualquer thread
const maintainer = ac.newRole({
  catalog: ['submit'],
  project: ['create', 'update', 'delete'],
  deviceRequest: ['create'],
  comment: ['create'],
  bugReport: ['create'],
})

const admin = ac.newRole({
  ...adminAc.statements,
  catalog: ['submit', 'review', 'update'],
  project: ['create', 'update', 'delete'],
  deviceRequest: ['create', 'review'],
  comment: ['create', 'moderate'],
  bugReport: ['create'],
  notice: ['create', 'update', 'delete'],
})

const roles = { user, maintainer, admin }

export { roles }
