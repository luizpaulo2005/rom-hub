'use server'

import { eq } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { getUserIdWithPermission } from '@/auth/permission'
import { db } from '@/db'
import { bugs } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'
import { invalidInput } from '@/lib/catalog-submission'
import { compareReleases } from '@/lib/release-order'
import { type BugFormInput, bugFormSchema } from '@/lib/validation/bugs'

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

  const project = await db.query.projects.findFirst({
    where: { id: bug.projectId, ownerId: userId },
    columns: { id: true },
    with: {
      releases: {
        where: {
          id: { in: [bug.foundInId, bug.fixedInId ?? bug.foundInId] },
        },
        columns: { id: true, buildDate: true, createdAt: true },
      },
    },
  })

  if (!project) {
    return {
      ok: false,
      error: 'Select one of your projects.',
      fieldErrors: { projectId: 'This project is not available' },
    }
  }

  const foundIn = project.releases.find(({ id }) => id === bug.foundInId)
  const fixedIn = project.releases.find(({ id }) => id === bug.fixedInId)

  if (!foundIn) {
    return {
      ok: false,
      error: 'Select a release of this project.',
      fieldErrors: { foundInId: 'This release is not available' },
    }
  }

  if (bug.fixedInId && !fixedIn) {
    return {
      ok: false,
      error: 'Select a release of this project.',
      fieldErrors: { fixedInId: 'This release is not available' },
    }
  }

  if (fixedIn && compareReleases(fixedIn, foundIn) <= 0) {
    return {
      ok: false,
      error: 'The fix must come in a later release.',
      fieldErrors: {
        fixedInId: 'Must be after the release where it was found',
      },
    }
  }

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

  await db.delete(bugs).where(eq(bugs.id, id))

  refresh()

  return { ok: true }
}

export { deleteBug, saveBug }
