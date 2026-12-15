'use server'

import { and, eq, isNull, or } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { getUserIdWithPermission } from '@/auth/permission'
import { db } from '@/db'
import { maintainerRequests, user } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'
import { audit } from '@/lib/audit'
import { invalidInput } from '@/lib/catalog-submission'
import { roleLabels } from '@/lib/labels'
import { submitterLabel } from '@/lib/submitter-label'
import { rejectRequestFormSchema } from '@/lib/validation/device-requests'
import {
  type MaintainerRequestFormInput,
  maintainerRequestFormSchema,
  type MaintainerReviewFormInput,
  maintainerReviewFormSchema,
} from '@/lib/validation/maintainer-requests'

const notAllowed: ActionResult = {
  ok: false,
  error: 'You are not allowed to do this.',
}

const alreadyReviewed: ActionResult = {
  ok: false,
  error: 'This request was not found or was already reviewed.',
}

const isUuid = (id: string) => z.uuid().safeParse(id).success

// só o cargo user tem a permissão, então maintainer e admin não pedem
const createMaintainerRequest = async (
  input: MaintainerRequestFormInput,
): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({
    maintainerRequest: ['create'],
  })

  if (!userId) return notAllowed

  const parsed = maintainerRequestFormSchema.safeParse(input)

  if (!parsed.success) return invalidInput

  const pending = await db.query.maintainerRequests.findFirst({
    where: { userId, status: 'pending' },
    columns: { id: true },
  })

  if (pending) {
    return {
      ok: false,
      error: 'You already have a request waiting for review.',
    }
  }

  await db.insert(maintainerRequests).values({ ...parsed.data, userId })

  refresh()

  return { ok: true }
}

// quem pediu cancela enquanto ainda não foi revisado
const cancelMaintainerRequest = async (id: string): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({
    maintainerRequest: ['create'],
  })

  if (!userId) return notAllowed
  if (!isUuid(id)) return invalidInput

  const [deleted] = await db
    .delete(maintainerRequests)
    .where(
      and(
        eq(maintainerRequests.id, id),
        eq(maintainerRequests.userId, userId),
        eq(maintainerRequests.status, 'pending'),
      ),
    )
    .returning({ id: maintainerRequests.id })

  if (!deleted) return alreadyReviewed

  refresh()

  return { ok: true }
}

const isPendingRequest = (id: string) =>
  and(eq(maintainerRequests.id, id), eq(maintainerRequests.status, 'pending'))

// aceite e cargo na mesma transação. O cargo só sobe de user (ou sem cargo):
// quem virou admin enquanto o pedido esperava não é rebaixado
const acceptMaintainerRequest = async (
  id: string,
  input: MaintainerReviewFormInput,
): Promise<ActionResult> => {
  const reviewerId = await getUserIdWithPermission({
    maintainerRequest: ['review'],
  })

  if (!reviewerId) return notAllowed

  const parsed = maintainerReviewFormSchema.safeParse(input)

  if (!parsed.success || !isUuid(id)) return invalidInput

  const accepted = await db.transaction(async (tx) => {
    const [request] = await tx
      .update(maintainerRequests)
      .set({
        status: 'accepted',
        response: parsed.data.response,
        reviewedBy: reviewerId,
        reviewedAt: new Date(),
      })
      .where(isPendingRequest(id))
      .returning({ userId: maintainerRequests.userId })

    if (!request) return false

    const [promoted] = await tx
      .update(user)
      .set({ role: 'maintainer' })
      .where(
        and(
          eq(user.id, request.userId),
          or(eq(user.role, 'user'), isNull(user.role)),
        ),
      )
      .returning({ name: user.name, username: user.username })

    // sem linha, o cargo não mudou (a conta já era maior que user)
    if (promoted) {
      await audit(tx, {
        actorId: reviewerId,
        action: 'user.role_change',
        targetId: request.userId,
        summary: `${submitterLabel(promoted)}: ${roleLabels.user} → ${roleLabels.maintainer} (request accepted)`,
      })
    }

    return true
  })

  if (!accepted) return alreadyReviewed

  refresh()

  return { ok: true }
}

const rejectMaintainerRequest = async (
  id: string,
  input: MaintainerReviewFormInput,
): Promise<ActionResult> => {
  const reviewerId = await getUserIdWithPermission({
    maintainerRequest: ['review'],
  })

  if (!reviewerId) return notAllowed

  const parsed = rejectRequestFormSchema.safeParse(input)

  if (!isUuid(id)) return invalidInput
  if (!parsed.success) {
    return {
      ok: false,
      error: 'Add a reason for the rejection.',
      fieldErrors: { response: 'Reason is required' },
    }
  }

  const [updated] = await db
    .update(maintainerRequests)
    .set({
      status: 'rejected',
      response: parsed.data.response,
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
    })
    .where(isPendingRequest(id))
    .returning({ id: maintainerRequests.id })

  if (!updated) return alreadyReviewed

  refresh()

  return { ok: true }
}

export {
  acceptMaintainerRequest,
  cancelMaintainerRequest,
  createMaintainerRequest,
  rejectMaintainerRequest,
}
