import { ac } from './access-control'

// só o user pede para virar maintainer
const user = ac.newRole({
  deviceRequest: ['create'],
  maintainerRequest: ['create'],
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

// só o que a UI usa: o adminAc inteiro liberaria impersonate, set-password,
// delete etc. em /api/auth/admin/*
const admin = ac.newRole({
  user: ['list', 'set-role'],
  catalog: ['submit', 'review', 'update'],
  project: ['create', 'update', 'delete'],
  deviceRequest: ['create', 'review'],
  maintainerRequest: ['review'],
  comment: ['create', 'moderate'],
  bugReport: ['create'],
  notice: ['create', 'update', 'delete'],
  auditLog: ['list'],
})

const roles = { user, maintainer, admin }

// do menor para o maior acesso; usado nos selects e na validação
const userRoles = [
  'user',
  'maintainer',
  'admin',
] as const satisfies (keyof typeof roles)[]

type UserRole = (typeof userRoles)[number]

export { roles, type UserRole, userRoles }
