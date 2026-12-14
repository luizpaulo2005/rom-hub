'use server'

import { and, eq, inArray } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { db } from '@/db'
import { uniqueViolationColumns } from '@/db/errors'
import { devices, deviceVariants } from '@/db/schema'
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
  type Submitter,
} from '@/lib/catalog-submission'
import {
  type DeviceFormInput,
  deviceFormSchema,
  standaloneVariantFormSchema,
  type VariantFormInput,
} from '@/lib/validation/devices'

const isUuid = (id: string) => z.uuid().safeParse(id).success

// a brand precisa estar aprovada, ou ser um envio pending do próprio autor;
// envio aprovado na hora (admin) só aceita brand aprovada
const isBrandAllowed = async (brandId: string, submitter: Submitter) => {
  const brand = await db.query.brands.findFirst({
    where: { id: brandId },
    columns: { approvalStatus: true, submittedBy: true },
  })

  if (!brand) return false
  if (brand.approvalStatus === 'approved') return true

  return (
    !submitter.canReview &&
    brand.approvalStatus === 'pending' &&
    brand.submittedBy === submitter.userId
  )
}

// sem id cria; com id edita um envio próprio ainda pending ou rejected.
// As variantes do form substituem as anteriores e seguem a aprovação do device
const saveDevice = async (
  input: DeviceFormInput,
  id?: string,
): Promise<ActionResult> => {
  const submitter = await getSubmitter()

  if (!submitter) return forbidden

  const parsed = deviceFormSchema.safeParse(input)

  if (!parsed.success || (id && !isUuid(id))) return invalidInput

  const { variants, ...device } = parsed.data

  if (!(await isBrandAllowed(device.brandId, submitter))) {
    return {
      ok: false,
      error: 'Select an approved brand or one of your pending brands.',
      fieldErrors: { brandId: 'This brand is not available' },
    }
  }

  const fields = submissionFields(submitter)

  try {
    const result = await db.transaction(async (tx) => {
      let deviceId = id

      if (!deviceId) {
        const [created] = await tx
          .insert(devices)
          .values({ ...device, ...fields, submittedBy: submitter.userId })
          .returning({ id: devices.id })

        deviceId = created.id
      } else {
        const [updated] = await tx
          .update(devices)
          .set({ ...device, ...fields })
          .where(
            and(
              eq(devices.id, deviceId),
              eq(devices.submittedBy, submitter.userId),
              inArray(devices.approvalStatus, editableStatuses),
            ),
          )
          .returning({ id: devices.id })

        if (!updated) return notEditable

        await tx
          .delete(deviceVariants)
          .where(eq(deviceVariants.deviceId, deviceId))
      }

      if (variants.length) {
        await tx.insert(deviceVariants).values(
          variants.map((variant) => ({
            ...variant,
            ...fields,
            deviceId,
            submittedBy: submitter.userId,
          })),
        )
      }

      return null
    })

    if (result) return result
  } catch (error) {
    if (uniqueViolationColumns(error)?.includes('codename')) {
      return alreadyTaken({ codename: 'A device with this codename exists' })
    }
    throw error
  }

  refresh()

  return { ok: true }
}

// variante avulsa, só para device já aprovado
const saveVariant = async (
  input: VariantFormInput,
  id?: string,
): Promise<ActionResult> => {
  const submitter = await getSubmitter()

  if (!submitter) return forbidden

  const parsed = standaloneVariantFormSchema.safeParse(input)

  if (!parsed.success || (id && !isUuid(id))) return invalidInput

  const device = await db.query.devices.findFirst({
    where: { id: parsed.data.deviceId, approvalStatus: 'approved' },
    columns: { id: true },
  })

  if (!device) {
    return {
      ok: false,
      error: 'Variants can only be added to approved devices.',
      fieldErrors: { deviceId: 'This device is not available' },
    }
  }

  const values = { ...parsed.data, ...submissionFields(submitter) }

  try {
    if (!id) {
      await db
        .insert(deviceVariants)
        .values({ ...values, submittedBy: submitter.userId })
    } else {
      const [updated] = await db
        .update(deviceVariants)
        .set(values)
        .where(
          and(
            eq(deviceVariants.id, id),
            eq(deviceVariants.submittedBy, submitter.userId),
            inArray(deviceVariants.approvalStatus, editableStatuses),
          ),
        )
        .returning({ id: deviceVariants.id })

      if (!updated) return notEditable
    }
  } catch (error) {
    if (uniqueViolationColumns(error)?.includes('model')) {
      return alreadyTaken({ model: 'This device already has this model' })
    }
    throw error
  }

  refresh()

  return { ok: true }
}

// edição do catálogo aprovado (admin): só os dados do device; as variantes
// aprovadas são itens próprios, editados com updateApprovedVariant
const updateApprovedDevice = async (
  input: DeviceFormInput,
  id?: string,
): Promise<ActionResult> => {
  if (!(await getEditorId())) return notEditor

  const parsed = deviceFormSchema
    .omit({ variants: true })
    .safeParse({ ...input, variants: undefined })

  if (!parsed.success || !id || !isUuid(id)) return invalidInput

  const brand = await db.query.brands.findFirst({
    where: { id: parsed.data.brandId, approvalStatus: 'approved' },
    columns: { id: true },
  })

  if (!brand) {
    return {
      ok: false,
      error: 'Select an approved brand.',
      fieldErrors: { brandId: 'This brand is not available' },
    }
  }

  try {
    const [updated] = await db
      .update(devices)
      .set(parsed.data)
      .where(and(eq(devices.id, id), eq(devices.approvalStatus, 'approved')))
      .returning({ id: devices.id })

    if (!updated) return notApproved
  } catch (error) {
    if (uniqueViolationColumns(error)?.includes('codename')) {
      return alreadyTaken({ codename: 'A device with this codename exists' })
    }
    throw error
  }

  refresh()

  return { ok: true }
}

// edição de variante aprovada (admin); o device de destino precisa estar
// aprovado
const updateApprovedVariant = async (
  input: VariantFormInput,
  id?: string,
): Promise<ActionResult> => {
  if (!(await getEditorId())) return notEditor

  const parsed = standaloneVariantFormSchema.safeParse(input)

  if (!parsed.success || !id || !isUuid(id)) return invalidInput

  const device = await db.query.devices.findFirst({
    where: { id: parsed.data.deviceId, approvalStatus: 'approved' },
    columns: { id: true },
  })

  if (!device) {
    return {
      ok: false,
      error: 'Select an approved device.',
      fieldErrors: { deviceId: 'This device is not available' },
    }
  }

  try {
    const [updated] = await db
      .update(deviceVariants)
      .set(parsed.data)
      .where(
        and(
          eq(deviceVariants.id, id),
          eq(deviceVariants.approvalStatus, 'approved'),
        ),
      )
      .returning({ id: deviceVariants.id })

    if (!updated) return notApproved
  } catch (error) {
    if (uniqueViolationColumns(error)?.includes('model')) {
      return alreadyTaken({ model: 'This device already has this model' })
    }
    throw error
  }

  refresh()

  return { ok: true }
}

export { saveDevice, saveVariant, updateApprovedDevice, updateApprovedVariant }
