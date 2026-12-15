import { z } from 'zod'

import { db } from '@/db'
import { publicActivity } from '@/lib/public'

const pageSize = 20

// paginação por cursor: o id é uuid v7, então a ordem do id é a da criação.
// Busca um a mais para saber se existe página seguinte
const getFeed = async (before?: string) => {
  const cursor = z.uuid().safeParse(before).data

  const rows = await db.query.activities.findMany({
    where: { ...publicActivity, ...(cursor && { id: { lt: cursor } }) },
    orderBy: { id: 'desc' },
    limit: pageSize + 1,
    columns: { id: true, type: true, data: true, createdAt: true },
    with: {
      actor: {
        columns: { name: true, username: true, displayUsername: true },
      },
      project: {
        columns: { name: true, slug: true },
        with: {
          device: { columns: { marketName: true, codename: true } },
          rom: { columns: { name: true } },
        },
      },
      release: {
        columns: { versionTag: true, channel: true, androidVersion: true },
      },
    },
  })

  const activities = rows.slice(0, pageSize)
  const nextCursor =
    rows.length > pageSize ? activities[activities.length - 1].id : null

  // cursor inválido é ignorado: a página trata como a primeira
  return { activities, cursor, nextCursor }
}

type FeedActivity = Awaited<ReturnType<typeof getFeed>>['activities'][number]

export { type FeedActivity, getFeed }
