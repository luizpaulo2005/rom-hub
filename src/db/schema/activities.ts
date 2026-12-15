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
import { projects, type ProjectStatus } from './projects'
import { releases } from './releases'

const activityTypes = [
  'project_published',
  'release_published',
  'project_status_changed',
] as const

type ActivityType = (typeof activityTypes)[number]

// detalhe do evento; só a mudança de status tem
type ActivityData = { from: ProjectStatus; to: ProjectStatus }

// eventos do feed, gravados pelas actions. A visibilidade é conferida na
// leitura: project que volta a private some do feed
const activities = pgTable(
  'activities',
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    type: text().$type<ActivityType>().notNull(),
    actorId: uuid().references(() => user.id, { onDelete: 'set null' }),
    projectId: uuid()
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    releaseId: uuid().references(() => releases.id, { onDelete: 'cascade' }),
    data: jsonb().$type<ActivityData>(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('activities_createdAt_idx').on(table.createdAt),
    index('activities_projectId_idx').on(table.projectId),
  ],
)

export { activities, type ActivityData, type ActivityType, activityTypes }
