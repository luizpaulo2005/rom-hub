'use server'

import { and, eq } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { getUserIdWithPermission } from '@/auth/permission'
import { db } from '@/db'
import { deviceRequests } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'
import { invalidInput } from '@/lib/catalog-submission'
import {
  type AcceptRequestFormInput,
  acceptRequestFormSchema,
  type DeviceRequestFormInput,
  deviceRequestFormSchema,
  type RejectRequestFormInput,
  rejectRequestFormSchema,
} from '@/lib/validation/device-requests'

// limite de pedidos abertos por conta, contra spam
const maxPendingRequests = 5

const notAllowed: ActionResult = {
  ok: false,
  error: 'You are not allowed to do this.',
}

const alreadyReviewed: ActionResult = {
  ok: false,
  error: 'This request was not found or was already reviewed.',
}

const isUuid = (id: string) => z.uuid().safeParse(id).success

const createDeviceRequest = async (
  input: DeviceRequestFormInput,
): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({ deviceRequest: ['create'] })

  if (!userId) return notAllowed

  const parsed = deviceRequestFormSchema.safeParse(input)

  if (!parsed.success) return invalidInput

  const request = parsed.data

  const pending = await db.query.deviceRequests.findMany({
    where: { userId, status: 'pending' },
    columns: { model: true, codename: true },
  })

  if (pending.length >= maxPendingRequests) {
    return {
      ok: false,
      error: `You can have up to ${maxPendingRequests} open requests. Wait for a review or cancel one.`,
    }
  }

  // o mesmo device já pedido e em aberto (por nome ou codename)
  const isDuplicate = pending.some(
    ({ model, codename }) =>
      model.toLowerCase() === request.model.toLowerCase() ||
      (!!codename && codename === request.codename),
  )

  if (isDuplicate) {
    return {
      ok: false,
      error: 'You already have an open request for this device.',
      fieldErrors: { model: 'Already requested' },
    }
  }

  await db.insert(deviceRequests).values({ ...request, userId })

  refresh()

  return { ok: true }
}

// quem pediu cancela enquanto ainda não foi revisado
const cancelDeviceRequest = async (id: string): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({ deviceRequest: ['create'] })

  if (!userId) return notAllowed
  if (!isUuid(id)) return invalidInput

  const [deleted] = await db
    .delete(deviceRequests)
    .where(
      and(
        eq(deviceRequests.id, id),
        eq(deviceRequests.userId, userId),
        eq(deviceRequests.status, 'pending'),
      ),
    )
    .returning({ id: deviceRequests.id })

  if (!deleted) return alreadyReviewed

  refresh()

  return { ok: true }
}

// revisa só pedido ainda pending; o where garante que duas revisões ao mesmo
// tempo não se sobrescrevem
const reviewRequest = async (
  id: string,
  reviewerId: string,
  values: Pick<
    typeof deviceRequests.$inferInsert,
    'status' | 'deviceId' | 'response'
  >,
): Promise<ActionResult> => {
  const [updated] = await db
    .update(deviceRequests)
    .set({ ...values, reviewedBy: reviewerId, reviewedAt: new Date() })
    .where(and(eq(deviceRequests.id, id), eq(deviceRequests.status, 'pending')))
    .returning({ id: deviceRequests.id })

  if (!updated) return alreadyReviewed

  refresh()

  return { ok: true }
}

const acceptDeviceRequest = async (
  id: string,
  input: AcceptRequestFormInput,
): Promise<ActionResult> => {
  const reviewerId = await getUserIdWithPermission({
    deviceRequest: ['review'],
  })

  if (!reviewerId) return notAllowed

  const parsed = acceptRequestFormSchema.safeParse(input)

  if (!parsed.success || !isUuid(id)) return invalidInput

  const { deviceId, response } = parsed.data

  if (deviceId) {
    const device = await db.query.devices.findFirst({
      where: { id: deviceId, approvalStatus: 'approved' },
      columns: { id: true },
    })

    if (!device) {
      return {
        ok: false,
        error: 'Select an approved device.',
        fieldErrors: { deviceId: 'This device is not available' },
      }
    }
  }

  return reviewRequest(id, reviewerId, {
    status: 'accepted',
    deviceId,
    response,
  })
}

const rejectDeviceRequest = async (
  id: string,
  input: RejectRequestFormInput,
): Promise<ActionResult> => {
  const reviewerId = await getUserIdWithPermission({
    deviceRequest: ['review'],
  })

  if (!reviewerId) return notAllowed

  const parsed = rejectRequestFormSchema.safeParse(input)

  if (!parsed.success || !isUuid(id)) return invalidInput

  return reviewRequest(id, reviewerId, {
    status: 'rejected',
    deviceId: null,
    response: parsed.data.response,
  })
}

export {
  acceptDeviceRequest,
  cancelDeviceRequest,
  createDeviceRequest,
  rejectDeviceRequest,
}
