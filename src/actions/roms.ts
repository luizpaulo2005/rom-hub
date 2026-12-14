'use server'

import { and, eq, inArray } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { db } from '@/db'
import { uniqueViolationColumns } from '@/db/errors'
import { roms, type RomStatus, romStatuses } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'
import { getEditorId, notApproved, notEditor } from '@/lib/catalog-review'
import {
  alreadyTaken,
  editableStatuses,
  forbidden,
  getSubmitter,
  invalidInput,
  notEditable,
  submissionFields,
} from '@/lib/catalog-submission'
import { type RomFormInput, romFormSchema } from '@/lib/validation/roms'

const takenErrors = (error: unknown) => {
  const columns = uniqueViolationColumns(error)

  if (!columns) return null

  return alreadyTaken({
    ...(columns.includes('name') && {
      name: 'A ROM with this name already exists',
    }),
    ...(columns.includes('slug') && { slug: 'This slug is already taken' }),
  })
}

// sem id cria; com id edita um envio próprio ainda pending ou rejected
const saveRom = async (
  input: RomFormInput,
  id?: string,
): Promise<ActionResult> => {
  const submitter = await getSubmitter()

  if (!submitter) return forbidden

  const parsed = romFormSchema.safeParse(input)

  if (!parsed.success || (id && !z.uuid().safeParse(id).success)) {
    return invalidInput
  }

  const values = { ...parsed.data, ...submissionFields(submitter) }

  try {
    if (!id) {
      await db.insert(roms).values({ ...values, submittedBy: submitter.userId })
    } else {
      const [updated] = await db
        .update(roms)
        .set(values)
        .where(
          and(
            eq(roms.id, id),
            eq(roms.submittedBy, submitter.userId),
            inArray(roms.approvalStatus, editableStatuses),
          ),
        )
        .returning({ id: roms.id })

      if (!updated) return notEditable
    }
  } catch (error) {
    const taken = takenErrors(error)

    if (taken) return taken
    throw error
  }

  refresh()

  return { ok: true }
}

// edição do catálogo aprovado (admin): qualquer autor, a aprovação continua
const updateApprovedRom = async (
  input: RomFormInput,
  id?: string,
): Promise<ActionResult> => {
  if (!(await getEditorId())) return notEditor

  const parsed = romFormSchema.safeParse(input)

  if (!parsed.success || !id || !z.uuid().safeParse(id).success) {
    return invalidInput
  }

  try {
    const [updated] = await db
      .update(roms)
      .set(parsed.data)
      .where(and(eq(roms.id, id), eq(roms.approvalStatus, 'approved')))
      .returning({ id: roms.id })

    if (!updated) return notApproved
  } catch (error) {
    const taken = takenErrors(error)

    if (taken) return taken
    throw error
  }

  refresh()

  return { ok: true }
}

// status de ciclo de vida da ROM; só o admin muda, e só em ROM aprovada
const setRomStatus = async (
  id: string,
  status: RomStatus,
): Promise<ActionResult> => {
  if (!(await getEditorId())) return notEditor

  const parsed = z
    .object({ id: z.uuid(), status: z.enum(romStatuses) })
    .safeParse({ id, status })

  if (!parsed.success) return invalidInput

  const [updated] = await db
    .update(roms)
    .set({ status: parsed.data.status })
    .where(and(eq(roms.id, id), eq(roms.approvalStatus, 'approved')))
    .returning({ id: roms.id })

  if (!updated) return notApproved

  refresh()

  return { ok: true }
}

export { saveRom, setRomStatus, updateApprovedRom }
