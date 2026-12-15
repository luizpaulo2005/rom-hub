import { and, count, inArray, isNull } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '@/db'
import { comments } from '@/db/schema'
import { publicActivity } from '@/lib/public'

const pageSize = 20

// chave da thread: a do project (sem release) ou a de uma release
const threadKey = (projectId: string, releaseId: string | null) =>
  `${projectId}:${releaseId ?? ''}`

// comentários não apagados por thread, numa query só para a página toda
const commentCounts = async (projectIds: string[]) => {
  if (projectIds.length === 0) return new Map<string, number>()

  const rows = await db
    .select({
      projectId: comments.projectId,
      releaseId: comments.releaseId,
      total: count(),
    })
    .from(comments)
    .where(
      and(inArray(comments.projectId, projectIds), isNull(comments.deletedAt)),
    )
    .groupBy(comments.projectId, comments.releaseId)

  return new Map(
    rows.map(({ projectId, releaseId, total }) => [
      threadKey(projectId, releaseId),
      total,
    ]),
  )
}

// paginação por cursor: o id é uuid v7, então a ordem do id é a da criação.
// Busca um a mais para saber se existe página seguinte
const getFeed = async (before?: string) => {
  const cursor = z.uuid().safeParse(before).data

  const rows = await db.query.activities.findMany({
    where: { ...publicActivity, ...(cursor && { id: { lt: cursor } }) },
    orderBy: { id: 'desc' },
    limit: pageSize + 1,
    columns: {
      id: true,
      type: true,
      projectId: true,
      releaseId: true,
      data: true,
      createdAt: true,
    },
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

  const page = rows.slice(0, pageSize)
  const nextCursor = rows.length > pageSize ? page[page.length - 1].id : null

  // evento de release aponta para a thread da release; os de project, para a
  // do project (releaseId já vem null)
  const counts = await commentCounts([
    ...new Set(page.map(({ projectId }) => projectId)),
  ])
  const activities = page.map((activity) => ({
    ...activity,
    commentCount:
      counts.get(threadKey(activity.projectId, activity.releaseId)) ?? 0,
  }))

  // cursor inválido é ignorado: a página trata como a primeira
  return { activities, cursor, nextCursor }
}

type FeedActivity = Awaited<ReturnType<typeof getFeed>>['activities'][number]

export { type FeedActivity, getFeed }
