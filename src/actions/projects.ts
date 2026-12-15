'use server'

import { and, eq } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { getUserIdWithPermission } from '@/auth/permission'
import { db } from '@/db'
import { uniqueViolationColumns } from '@/db/errors'
import { projects } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'
import { alreadyTaken, invalidInput } from '@/lib/catalog-submission'
import {
  type ProjectFormInput,
  projectFormSchema,
} from '@/lib/validation/projects'

const forbidden: ActionResult = {
  ok: false,
  error: 'You are not allowed to manage projects.',
}

const projectNotFound: ActionResult = {
  ok: false,
  error: 'This project was not found.',
}

const isUuid = (id: string) => z.uuid().safeParse(id).success

// project só aponta para device e rom aprovados
const catalogErrors = async (
  deviceId: string,
  romId: string,
): Promise<ActionResult | null> => {
  const [device, rom] = await Promise.all([
    db.query.devices.findFirst({
      where: { id: deviceId, approvalStatus: 'approved' },
      columns: { id: true },
    }),
    db.query.roms.findFirst({
      where: { id: romId, approvalStatus: 'approved' },
      columns: { id: true },
    }),
  ])

  if (device && rom) return null

  return {
    ok: false,
    error: 'Select an approved device and ROM.',
    fieldErrors: {
      ...(!device && { deviceId: 'This device is not available' }),
      ...(!rom && { romId: 'This ROM is not available' }),
    },
  }
}

// sem id cria; com id edita um project do próprio usuário. O device não muda
// depois da primeira release (as variantes das releases são desse device)
const saveProject = async (
  input: ProjectFormInput,
  id?: string,
): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({
    project: [id ? 'update' : 'create'],
  })

  if (!userId) return forbidden

  const parsed = projectFormSchema.safeParse(input)

  if (!parsed.success || (id && !isUuid(id))) return invalidInput

  const data = parsed.data
  const catalogError = await catalogErrors(data.deviceId, data.romId)

  if (catalogError) return catalogError

  try {
    if (!id) {
      await db.insert(projects).values({ ...data, ownerId: userId })
    } else {
      const current = await db.query.projects.findFirst({
        where: { id, ownerId: userId },
        columns: { deviceId: true },
        with: { releases: { columns: { id: true }, limit: 1 } },
      })

      if (!current) return projectNotFound

      if (current.deviceId !== data.deviceId && current.releases.length) {
        return {
          ok: false,
          error: 'The device cannot change once the project has releases.',
          fieldErrors: { deviceId: 'Locked by existing releases' },
        }
      }

      await db
        .update(projects)
        .set(data)
        .where(and(eq(projects.id, id), eq(projects.ownerId, userId)))
    }
  } catch (error) {
    if (uniqueViolationColumns(error)?.includes('slug')) {
      return alreadyTaken({ slug: 'This slug is already taken' })
    }
    throw error
  }

  refresh()

  return { ok: true }
}

// apaga o project e, em cascata, as releases dele
const deleteProject = async (id: string): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({ project: ['delete'] })

  if (!userId) return forbidden
  if (!isUuid(id)) return invalidInput

  const [deleted] = await db
    .delete(projects)
    .where(and(eq(projects.id, id), eq(projects.ownerId, userId)))
    .returning({ id: projects.id })

  if (!deleted) return projectNotFound

  refresh()

  return { ok: true }
}

export { deleteProject, saveProject }
