'use server'

import { eq } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { getUserIdWithPermission } from '@/auth/permission'
import { db } from '@/db'
import { uniqueViolationColumns } from '@/db/errors'
import { bugs } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'
import { audit } from '@/lib/audit'
import { checkBug } from '@/lib/bug-checks'
import { invalidInput } from '@/lib/catalog-submission'
import {
  type BugFormInput,
  bugFormSchema,
  type MarkFixedFormInput,
  markFixedFormSchema,
} from '@/lib/validation/bugs'

// bug faz parte do project: as permissões são as de project
const forbidden: ActionResult = {
  ok: false,
  error: 'You are not allowed to manage bugs.',
}

const bugNotFound: ActionResult = {
  ok: false,
  error: 'This bug was not found.',
}

const isUuid = (id: string) => z.uuid().safeParse(id).success

// o bug precisa ser de um project do próprio usuário
const isOwnBug = async (id: string, userId: string) =>
  !!(await db.query.bugs.findFirst({
    where: { id, project: { ownerId: userId } },
    columns: { id: true },
  }))

// sem id cria; com id edita. Found in e fixed in são releases do project, e a
// correção não pode vir antes de onde o bug foi encontrado
const saveBug = async (
  input: BugFormInput,
  id?: string,
): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({ project: ['update'] })

  if (!userId) return forbidden

  const parsed = bugFormSchema.safeParse(input)

  if (!parsed.success || (id && !isUuid(id))) return invalidInput

  const bug = parsed.data
  const error = await checkBug(bug, userId)

  if (error) return error

  if (!id) {
    await db.insert(bugs).values(bug)
  } else {
    if (!(await isOwnBug(id, userId))) return bugNotFound

    await db.update(bugs).set(bug).where(eq(bugs.id, id))
  }

  refresh()

  return { ok: true }
}

const deleteBug = async (id: string): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({ project: ['update'] })

  if (!userId) return forbidden
  if (!isUuid(id)) return invalidInput
  if (!(await isOwnBug(id, userId))) return bugNotFound

  await db.transaction(async (tx) => {
    const [bug] = await tx
      .delete(bugs)
      .where(eq(bugs.id, id))
      .returning({ title: bugs.title })

    if (bug) {
      await audit(tx, {
        actorId: userId,
        action: 'bug.delete',
        targetId: id,
        summary: bug.title,
      })
    }
  })

  refresh()

  return { ok: true }
}

const alreadyTracked: ActionResult = {
  ok: false,
  error: 'This comment is already tracked as a bug.',
}

// "Track as bug": cria o bug a partir de um comentário da thread de uma
// release, num project do próprio usuário; o comentário fica como origem
const trackCommentAsBug = async (
  commentId: string,
  input: BugFormInput,
): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({ project: ['update'] })

  if (!userId) return forbidden

  const parsed = bugFormSchema.safeParse(input)

  if (!parsed.success || !isUuid(commentId)) return invalidInput

  const bug = parsed.data

  const comment = await db.query.comments.findFirst({
    where: {
      id: commentId,
      projectId: bug.projectId,
      releaseId: { isNotNull: true },
      deletedAt: { isNull: true },
      project: { ownerId: userId },
    },
    columns: { id: true },
    with: { trackedBug: { columns: { id: true } } },
  })

  if (!comment) {
    return { ok: false, error: 'This comment was not found or was deleted.' }
  }

  if (comment.trackedBug) return alreadyTracked

  const error = await checkBug(bug, userId)

  if (error) return error

  // o unique de sourceCommentId barra dois "Track as bug" ao mesmo tempo
  try {
    await db.insert(bugs).values({ ...bug, sourceCommentId: commentId })
  } catch (insertError) {
    if (uniqueViolationColumns(insertError)) return alreadyTracked

    throw insertError
  }

  refresh()

  return { ok: true }
}

// "Mark as fixed" da página pública: grava só o fixed in, com as mesmas
// regras do bug inteiro (release do project, depois do found in)
const markBugFixed = async (
  id: string,
  input: MarkFixedFormInput,
): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({ project: ['update'] })

  if (!userId) return forbidden

  const parsed = markFixedFormSchema.safeParse(input)

  if (!parsed.success || !isUuid(id)) return invalidInput

  const { fixedInId } = parsed.data

  const bug = await db.query.bugs.findFirst({
    where: { id, project: { ownerId: userId } },
    columns: {
      projectId: true,
      title: true,
      description: true,
      severity: true,
      foundInId: true,
    },
  })

  if (!bug?.foundInId) return bugNotFound

  if (fixedInId === bug.foundInId) {
    return {
      ok: false,
      error: 'The fix must come in a later release.',
      fieldErrors: {
        fixedInId: 'Must be after the release where it was found',
      },
    }
  }

  const error = await checkBug(
    { ...bug, foundInId: bug.foundInId, fixedInId },
    userId,
  )

  if (error) return error

  await db.update(bugs).set({ fixedInId }).where(eq(bugs.id, id))

  refresh()

  return { ok: true }
}

export { deleteBug, markBugFixed, saveBug, trackCommentAsBug }
