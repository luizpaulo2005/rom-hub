'use server'

import { eq } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { getUserIdWithPermission } from '@/auth/permission'
import { db } from '@/db'
import { uniqueViolationColumns } from '@/db/errors'
import {
  activities,
  releaseChecks,
  releaseFiles,
  releases,
  releaseVariants,
} from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'
import { audit } from '@/lib/audit'
import { alreadyTaken, invalidInput } from '@/lib/catalog-submission'
import { defaultCheckItems } from '@/lib/checks'
import {
  type ChecksFormInput,
  checksFormSchema,
  type ReleaseFormInput,
  releaseFormSchema,
} from '@/lib/validation/releases'

// release faz parte do project: as permissões são as de project
const forbidden: ActionResult = {
  ok: false,
  error: 'You are not allowed to manage releases.',
}

const releaseNotFound: ActionResult = {
  ok: false,
  error: 'This release was not found.',
}

const isUuid = (id: string) => z.uuid().safeParse(id).success

// a release precisa ser de um project do próprio usuário
const isOwnRelease = async (id: string, userId: string) =>
  !!(await db.query.releases.findFirst({
    where: { id, project: { ownerId: userId } },
    columns: { id: true },
  }))

// sem id cria; com id edita. Variantes e arquivos do form substituem os
// anteriores; as variantes precisam ser aprovadas e do device do project
const saveRelease = async (
  input: ReleaseFormInput,
  id?: string,
): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({ project: ['update'] })

  if (!userId) return forbidden

  const parsed = releaseFormSchema.safeParse(input)

  if (!parsed.success || (id && !isUuid(id))) return invalidInput

  const { variantIds, files, ...release } = parsed.data

  const project = await db.query.projects.findFirst({
    where: { id: release.projectId, ownerId: userId },
    columns: { deviceId: true },
  })

  if (!project) {
    return {
      ok: false,
      error: 'Select one of your projects.',
      fieldErrors: { projectId: 'This project is not available' },
    }
  }

  if (variantIds.length) {
    const variants = await db.query.deviceVariants.findMany({
      where: {
        id: { in: variantIds },
        deviceId: project.deviceId,
        approvalStatus: 'approved',
      },
      columns: { id: true },
    })

    if (variants.length !== variantIds.length) {
      return {
        ok: false,
        error: 'Select approved variants of the project device.',
        fieldErrors: { variantIds: 'Some variants are not available' },
      }
    }
  }

  const current = id
    ? await db.query.releases.findFirst({
      where: { id, project: { ownerId: userId } },
      columns: { projectId: true, publishedAt: true },
    })
    : undefined

  if (id && !current) return releaseNotFound

  // checks, bugs e eventos do feed são do project: a release não muda de
  // project depois de criada
  if (current && current.projectId !== release.projectId) {
    return {
      ok: false,
      error: 'A release cannot move to another project.',
      fieldErrors: { projectId: 'Locked after creation' },
    }
  }

  // a primeira publicação grava publishedAt e vira evento do feed
  const firstPublish = release.status === 'published' && !current?.publishedAt

  try {
    await db.transaction(async (tx) => {
      let releaseId = id

      if (!releaseId) {
        // a anterior é buscada antes de inserir, senão a nova seria a última
        const previous = await tx.query.releases.findFirst({
          where: { projectId: release.projectId },
          orderBy: { createdAt: 'desc' },
          columns: { id: true },
          with: { checks: { columns: { item: true }, orderBy: { id: 'asc' } } },
        })

        const [created] = await tx
          .insert(releases)
          .values({ ...release, publishedAt: firstPublish ? new Date() : null })
          .returning({ id: releases.id })

        releaseId = created.id

        // checks da anterior, todos untested; a primeira usa o modelo padrão
        const checkItems = previous
          ? previous.checks.map(({ item }) => item)
          : defaultCheckItems

        if (checkItems.length) {
          await tx
            .insert(releaseChecks)
            .values(checkItems.map((item) => ({ releaseId: created.id, item })))
        }
      } else {
        await tx
          .update(releases)
          .set({ ...release, ...(firstPublish && { publishedAt: new Date() }) })
          .where(eq(releases.id, releaseId))
        await tx
          .delete(releaseVariants)
          .where(eq(releaseVariants.releaseId, releaseId))
        await tx
          .delete(releaseFiles)
          .where(eq(releaseFiles.releaseId, releaseId))
      }

      if (variantIds.length) {
        await tx
          .insert(releaseVariants)
          .values(variantIds.map((variantId) => ({ releaseId, variantId })))
      }

      if (files.length) {
        await tx
          .insert(releaseFiles)
          .values(files.map((file) => ({ ...file, releaseId })))
      }

      if (firstPublish) {
        await tx.insert(activities).values({
          type: 'release_published',
          actorId: userId,
          projectId: release.projectId,
          releaseId,
        })
      }
    })
  } catch (error) {
    if (uniqueViolationColumns(error)?.includes('versionTag')) {
      return alreadyTaken({
        versionTag: 'This project already has this version tag',
      })
    }
    throw error
  }

  refresh()

  return { ok: true }
}

// os checks do form substituem os anteriores da release
const saveReleaseChecks = async (
  releaseId: string,
  input: ChecksFormInput,
): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({ project: ['update'] })

  if (!userId) return forbidden

  const parsed = checksFormSchema.safeParse(input)

  if (!parsed.success || !isUuid(releaseId)) return invalidInput
  if (!(await isOwnRelease(releaseId, userId))) return releaseNotFound

  const { checks } = parsed.data

  await db.transaction(async (tx) => {
    await tx.delete(releaseChecks).where(eq(releaseChecks.releaseId, releaseId))

    if (checks.length) {
      await tx
        .insert(releaseChecks)
        .values(checks.map((check) => ({ ...check, releaseId })))
    }
  })

  refresh()

  return { ok: true }
}

const deleteRelease = async (id: string): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({ project: ['delete'] })

  if (!userId) return forbidden
  if (!isUuid(id)) return invalidInput
  const release = await db.query.releases.findFirst({
    where: { id, project: { ownerId: userId } },
    columns: { versionTag: true },
    with: { project: { columns: { name: true } } },
  })

  if (!release) return releaseNotFound

  await db.transaction(async (tx) => {
    await tx.delete(releases).where(eq(releases.id, id))
    await audit(tx, {
      actorId: userId,
      action: 'release.delete',
      targetId: id,
      summary: `${release.project.name} ${release.versionTag}`,
    })
  })

  refresh()

  return { ok: true }
}

export { deleteRelease, saveRelease, saveReleaseChecks }
