'use server'

import { and, count, eq, gt, isNull } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import {
  getSession,
  getUserIdWithPermission,
  hasPermission,
} from '@/auth/permission'
import { db } from '@/db'
import { comments } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'
import { audit } from '@/lib/audit'
import { invalidInput } from '@/lib/catalog-submission'
import { publicProject, publicRelease } from '@/lib/public'
import { submitterLabel } from '@/lib/submitter-label'
import {
  type CommentFormInput,
  commentFormSchema,
  type NewCommentInput,
  newCommentSchema,
} from '@/lib/validation/comments'

// regra 12: até 10 comentários a cada 10 minutos por conta
// ponytail: janela fixa contada no banco; trocar por limite em memória ou
// redis se o volume crescer
const rateLimitWindowMs = 10 * 60 * 1000
const maxCommentsPerWindow = 10

const notAllowed: ActionResult = {
  ok: false,
  error: 'You are not allowed to do this.',
}

const commentNotFound: ActionResult = {
  ok: false,
  error: 'This comment was not found or was deleted.',
}

const isUuid = (id: string) => z.uuid().safeParse(id).success

const isRateLimited = async (authorId: string) => {
  const since = new Date(Date.now() - rateLimitWindowMs)

  const [{ total }] = await db
    .select({ total: count() })
    .from(comments)
    .where(and(eq(comments.authorId, authorId), gt(comments.createdAt, since)))

  return total >= maxCommentsPerWindow
}

// regra 11: só comenta em item público; na thread da release, a release
// precisa estar publicada e ser do project
const isOpenThread = async (projectId: string, releaseId: string | null) =>
  releaseId
    ? !!(await db.query.releases.findFirst({
        where: { id: releaseId, projectId, ...publicRelease },
        columns: { id: true },
      }))
    : !!(await db.query.projects.findFirst({
        where: { id: projectId, ...publicProject },
        columns: { id: true },
      }))

// resposta só de comentário raiz, ainda não apagado, da mesma thread
const isRootComment = async (
  id: string,
  projectId: string,
  releaseId: string | null,
) =>
  !!(await db.query.comments.findFirst({
    where: {
      id,
      projectId,
      releaseId: releaseId ?? { isNull: true },
      parentId: { isNull: true },
      deletedAt: { isNull: true },
    },
    columns: { id: true },
  }))

const createComment = async (input: NewCommentInput): Promise<ActionResult> => {
  const authorId = await getUserIdWithPermission({ comment: ['create'] })

  if (!authorId) return notAllowed

  const parsed = newCommentSchema.safeParse(input)

  if (!parsed.success) return invalidInput

  const comment = parsed.data
  const releaseId = comment.releaseId ?? null
  const parentId = comment.parentId ?? null

  if (!(await isOpenThread(comment.projectId, releaseId))) {
    return { ok: false, error: 'This discussion is not available.' }
  }

  if (
    parentId &&
    !(await isRootComment(parentId, comment.projectId, releaseId))
  ) {
    return commentNotFound
  }

  if (await isRateLimited(authorId)) {
    return {
      ok: false,
      error: 'You are commenting too fast. Wait a few minutes and try again.',
    }
  }

  await db.insert(comments).values({ ...comment, authorId })

  refresh()

  return { ok: true }
}

// só o autor edita, e só enquanto o comentário não foi apagado
const updateComment = async (
  id: string,
  input: CommentFormInput,
): Promise<ActionResult> => {
  const authorId = await getUserIdWithPermission({ comment: ['create'] })

  if (!authorId) return notAllowed

  const parsed = commentFormSchema.safeParse(input)

  if (!parsed.success || !isUuid(id)) return invalidInput

  const [updated] = await db
    .update(comments)
    .set({ body: parsed.data.body, editedAt: new Date() })
    .where(
      and(
        eq(comments.id, id),
        eq(comments.authorId, authorId),
        isNull(comments.deletedAt),
      ),
    )
    .returning({ id: comments.id })

  if (!updated) return commentNotFound

  refresh()

  return { ok: true }
}

// regra 12: apaga o autor, o dono do project e quem tem comment:moderate
const deleteComment = async (id: string): Promise<ActionResult> => {
  const session = await getSession()

  if (!session) return notAllowed
  if (!isUuid(id)) return invalidInput

  const { id: userId, role } = session.user

  const comment = await db.query.comments.findFirst({
    where: { id, deletedAt: { isNull: true } },
    columns: { authorId: true },
    with: {
      project: { columns: { ownerId: true, name: true } },
      author: { columns: { name: true, username: true } },
    },
  })

  if (!comment) return commentNotFound

  const canDelete =
    comment.authorId === userId ||
    comment.project.ownerId === userId ||
    (await hasPermission(role, { comment: ['moderate'] }))

  if (!canDelete) return notAllowed

  // apagar o próprio comentário não é moderação, então não vai para o log
  await db.transaction(async (tx) => {
    const [deleted] = await tx
      .update(comments)
      .set({ body: '', deletedAt: new Date() })
      .where(and(eq(comments.id, id), isNull(comments.deletedAt)))
      .returning({ id: comments.id })

    if (deleted && comment.authorId !== userId) {
      await audit(tx, {
        actorId: userId,
        action: 'comment.moderate',
        targetId: id,
        summary: `Comment by ${submitterLabel(comment.author)} on ${comment.project.name}`,
      })
    }
  })

  refresh()

  return { ok: true }
}

export { createComment, deleteComment, updateComment }
