import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { v7 as uuidv7 } from 'uuid'

import { user } from './auth'
import { devices } from './devices'
import { roms } from './roms'

const projectVisibilities = ['public', 'private'] as const
const projectStatuses = ['active', 'beta', 'paused', 'discontinued'] as const
const projectDistributions = ['official', 'unofficial'] as const

type ProjectDistribution = (typeof projectDistributions)[number]
type ProjectVisibility = (typeof projectVisibilities)[number]
type ProjectStatus = (typeof projectStatuses)[number]
type ProjectRepo = { label: string; url: string }

// do mantenedor, sem aprovação; device e rom precisam estar aprovados (o
// servidor confere). Dono, device e rom com restrict: não somem com o project
const projects = pgTable(
  'projects',
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    ownerId: uuid()
      .notNull()
      .references(() => user.id, { onDelete: 'restrict' }),
    deviceId: uuid()
      .notNull()
      .references(() => devices.id, { onDelete: 'restrict' }),
    romId: uuid()
      .notNull()
      .references(() => roms.id, { onDelete: 'restrict' }),
    name: text().notNull(),
    slug: text().notNull().unique(),
    repos: jsonb().$type<ProjectRepo[]>().default([]).notNull(),
    visibility: text().$type<ProjectVisibility>().default('private').notNull(),
    status: text().$type<ProjectStatus>().default('active').notNull(),
    // official = a equipe da ROM reconhece a build; declarado pelo mantenedor
    distribution: text()
      .$type<ProjectDistribution>()
      .default('unofficial')
      .notNull(),
    // primeira vez que ficou public; não é limpo se voltar a private
    publishedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('projects_ownerId_idx').on(table.ownerId),
    index('projects_deviceId_idx').on(table.deviceId),
    index('projects_romId_idx').on(table.romId),
  ],
)

export {
  type ProjectDistribution,
  projectDistributions,
  projects,
  type ProjectRepo,
  type ProjectStatus,
  projectStatuses,
  type ProjectVisibility,
  projectVisibilities,
}
