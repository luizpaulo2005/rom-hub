import { db } from '@/db'

type CommentRow = {
  id: string
  parentId: string | null
  deletedAt: Date | null
}

// raízes com as respostas, na ordem de criação. Resposta apagada some; raiz
// apagada só fica (como "deleted") se ainda tem resposta visível
const buildThreads = <T extends CommentRow>(rows: T[]) => {
  const replies = new Map<string, T[]>()

  for (const row of rows) {
    if (!row.parentId || row.deletedAt) continue

    replies.set(row.parentId, [...(replies.get(row.parentId) ?? []), row])
  }

  return rows
    .filter((row) => !row.parentId)
    .map((root) => ({ ...root, replies: replies.get(root.id) ?? [] }))
    .filter((root) => !root.deletedAt || root.replies.length > 0)
}

// thread do project (releaseId null) ou de uma release; o item já foi
// conferido como público pela página
// ponytail: carrega a thread inteira; paginar quando passar de centenas
const getThread = async (projectId: string, releaseId: string | null) => {
  const rows = await db.query.comments.findMany({
    where: { projectId, releaseId: releaseId ?? { isNull: true } },
    orderBy: { id: 'asc' },
    columns: {
      id: true,
      authorId: true,
      parentId: true,
      body: true,
      editedAt: true,
      deletedAt: true,
      createdAt: true,
    },
    with: {
      author: { columns: { name: true, username: true } },
    },
  })

  return {
    threads: buildThreads(rows),
    total: rows.filter(({ deletedAt }) => !deletedAt).length,
  }
}

type CommentThread = Awaited<ReturnType<typeof getThread>>['threads'][number]

export { buildThreads, type CommentThread, getThread }
