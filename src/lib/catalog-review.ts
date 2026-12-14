import { getUserIdWithPermission } from '@/auth/permission'
import { brands, devices, deviceVariants, roms } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'

const catalogKinds = ['brand', 'device', 'variant', 'rom'] as const

type CatalogKind = (typeof catalogKinds)[number]

const catalogTables = {
  brand: brands,
  device: devices,
  variant: deviceVariants,
  rom: roms,
}

// id de quem revisa; precisa de catalog:review (admin)
const getReviewerId = () => getUserIdWithPermission({ catalog: ['review'] })

// id de quem edita o catálogo aprovado; precisa de catalog:update (admin)
const getEditorId = () => getUserIdWithPermission({ catalog: ['update'] })

const notReviewer: ActionResult = {
  ok: false,
  error: 'You are not allowed to review the catalog.',
}

const notEditor: ActionResult = {
  ok: false,
  error: 'You are not allowed to edit the catalog.',
}

const notApproved: ActionResult = {
  ok: false,
  error: 'This item was not found or is not approved.',
}

const alreadyReviewed: ActionResult = {
  ok: false,
  error: 'This item was already reviewed or changed. Refresh and try again.',
}

export {
  alreadyReviewed,
  type CatalogKind,
  getEditorId,
  notApproved,
  notEditor,
  catalogKinds,
  catalogTables,
  getReviewerId,
  notReviewer,
}
