import { getSession, hasPermission } from '@/auth/permission'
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
const getReviewerId = async () => {
  const session = await getSession()

  if (!session) return null
  if (!(await hasPermission(session.user.role, { catalog: ['review'] }))) {
    return null
  }

  return session.user.id
}

const notReviewer: ActionResult = {
  ok: false,
  error: 'You are not allowed to review the catalog.',
}

const alreadyReviewed: ActionResult = {
  ok: false,
  error: 'This item was already reviewed or changed. Refresh and try again.',
}

export {
  alreadyReviewed,
  type CatalogKind,
  catalogKinds,
  catalogTables,
  getReviewerId,
  notReviewer,
}
