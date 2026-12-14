'use server'

import { and, eq, inArray } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { db } from '@/db'
import { uniqueViolationColumns } from '@/db/errors'
import { brands } from '@/db/schema'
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
import { type BrandFormInput, brandFormSchema } from '@/lib/validation/brands'

const takenErrors = (error: unknown) => {
  const columns = uniqueViolationColumns(error)

  if (!columns) return null

  return alreadyTaken({
    ...(columns.includes('name') && {
      name: 'A brand with this name already exists',
    }),
    ...(columns.includes('slug') && { slug: 'This slug is already taken' }),
  })
}

// sem id cria; com id edita um envio próprio ainda pending ou rejected
const saveBrand = async (
  input: BrandFormInput,
  id?: string,
): Promise<ActionResult> => {
  const submitter = await getSubmitter()

  if (!submitter) return forbidden

  const parsed = brandFormSchema.safeParse(input)

  if (!parsed.success || (id && !z.uuid().safeParse(id).success)) {
    return invalidInput
  }

  const values = { ...parsed.data, ...submissionFields(submitter) }

  try {
    if (!id) {
      await db
        .insert(brands)
        .values({ ...values, submittedBy: submitter.userId })
    } else {
      const [updated] = await db
        .update(brands)
        .set(values)
        .where(
          and(
            eq(brands.id, id),
            eq(brands.submittedBy, submitter.userId),
            inArray(brands.approvalStatus, editableStatuses),
          ),
        )
        .returning({ id: brands.id })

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
const updateApprovedBrand = async (
  input: BrandFormInput,
  id?: string,
): Promise<ActionResult> => {
  if (!(await getEditorId())) return notEditor

  const parsed = brandFormSchema.safeParse(input)

  if (!parsed.success || !id || !z.uuid().safeParse(id).success) {
    return invalidInput
  }

  try {
    const [updated] = await db
      .update(brands)
      .set(parsed.data)
      .where(and(eq(brands.id, id), eq(brands.approvalStatus, 'approved')))
      .returning({ id: brands.id })

    if (!updated) return notApproved
  } catch (error) {
    const taken = takenErrors(error)

    if (taken) return taken
    throw error
  }

  refresh()

  return { ok: true }
}

export { saveBrand, updateApprovedBrand }
