'use server'

import { and, eq } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { db } from '@/db'
import { brands, deviceVariants } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'
import {
  alreadyReviewed,
  type CatalogKind,
  catalogKinds,
  catalogTables,
  getReviewerId,
  notReviewer,
} from '@/lib/catalog-review'
import { invalidInput } from '@/lib/catalog-submission'
import { type RejectFormInput, rejectFormSchema } from '@/lib/validation/review'

const targetSchema = z.object({
  kind: z.enum(catalogKinds),
  id: z.uuid(),
})

// o pai precisa estar aprovado antes: brand do device, device da variante.
// Item inexistente passa daqui e cai no alreadyReviewed do update
const parentNotApproved = async (kind: CatalogKind, id: string) => {
  if (kind === 'device') {
    const device = await db.query.devices.findFirst({
      where: { id },
      with: { brand: { columns: { approvalStatus: true } } },
    })

    return device && device.brand.approvalStatus !== 'approved'
      ? 'Approve the brand of this device first.'
      : null
  }

  if (kind === 'variant') {
    const variant = await db.query.deviceVariants.findFirst({
      where: { id },
      with: { device: { columns: { approvalStatus: true } } },
    })

    return variant && variant.device.approvalStatus !== 'approved'
      ? 'Approve the device of this variant first.'
      : null
  }

  return null
}

type Review =
  | { approvalStatus: 'approved'; rejectionReason: null }
  | { approvalStatus: 'rejected'; rejectionReason: string }

// grava a revisão só se o item ainda está pending; as variantes pending de um
// device seguem a decisão dele (foram enviadas junto, no mesmo form)
const applyReview = async (
  kind: CatalogKind,
  id: string,
  reviewerId: string,
  review: Review,
) => {
  // as quatro tabelas têm as mesmas approvalColumns; o cast só simplifica o
  // tipo da união, o SQL usa a tabela certa
  const table = catalogTables[kind] as typeof brands
  const fields = { ...review, reviewedBy: reviewerId, reviewedAt: new Date() }

  return db.transaction(async (tx) => {
    const [updated] = await tx
      .update(table)
      .set(fields)
      .where(and(eq(table.id, id), eq(table.approvalStatus, 'pending')))
      .returning({ id: table.id })

    if (!updated) return false

    if (kind === 'device') {
      await tx
        .update(deviceVariants)
        .set(fields)
        .where(
          and(
            eq(deviceVariants.deviceId, id),
            eq(deviceVariants.approvalStatus, 'pending'),
          ),
        )
    }

    return true
  })
}

const approveItem = async (
  kind: CatalogKind,
  id: string,
): Promise<ActionResult> => {
  const reviewerId = await getReviewerId()

  if (!reviewerId) return notReviewer

  const target = targetSchema.safeParse({ kind, id })

  if (!target.success) return invalidInput

  const blocked = await parentNotApproved(kind, id)

  if (blocked) return { ok: false, error: blocked }

  const reviewed = await applyReview(kind, id, reviewerId, {
    approvalStatus: 'approved',
    rejectionReason: null,
  })

  if (!reviewed) return alreadyReviewed

  refresh()

  return { ok: true }
}

const rejectItem = async (
  kind: CatalogKind,
  id: string,
  input: RejectFormInput,
): Promise<ActionResult> => {
  const reviewerId = await getReviewerId()

  if (!reviewerId) return notReviewer

  const target = targetSchema.safeParse({ kind, id })
  const parsed = rejectFormSchema.safeParse(input)

  if (!target.success || !parsed.success) return invalidInput

  const reviewed = await applyReview(kind, id, reviewerId, {
    approvalStatus: 'rejected',
    rejectionReason: parsed.data.rejectionReason,
  })

  if (!reviewed) return alreadyReviewed

  refresh()

  return { ok: true }
}

export { approveItem, rejectItem }
