import { defineRelations } from 'drizzle-orm'

import * as schema from '@/db/schema'

const relations = defineRelations(schema, (r) => ({
  user: {
    sessions: r.many.session({
      from: r.user.id,
      to: r.session.userId,
    }),
    accounts: r.many.account({
      from: r.user.id,
      to: r.account.userId,
    }),
  },
  session: {
    user: r.one.user({
      from: r.session.userId,
      to: r.user.id,
    }),
  },
  account: {
    user: r.one.user({
      from: r.account.userId,
      to: r.user.id,
    }),
  },
  brands: {
    devices: r.many.devices({
      from: r.brands.id,
      to: r.devices.brandId,
    }),
    submitter: r.one.user({
      from: r.brands.submittedBy,
      to: r.user.id,
      alias: 'brandSubmitter',
    }),
    reviewer: r.one.user({
      from: r.brands.reviewedBy,
      to: r.user.id,
      alias: 'brandReviewer',
    }),
  },
  devices: {
    brand: r.one.brands({
      from: r.devices.brandId,
      to: r.brands.id,
      optional: false,
    }),
    variants: r.many.deviceVariants({
      from: r.devices.id,
      to: r.deviceVariants.deviceId,
    }),
    submitter: r.one.user({
      from: r.devices.submittedBy,
      to: r.user.id,
      alias: 'deviceSubmitter',
    }),
    reviewer: r.one.user({
      from: r.devices.reviewedBy,
      to: r.user.id,
      alias: 'deviceReviewer',
    }),
  },
  deviceVariants: {
    device: r.one.devices({
      from: r.deviceVariants.deviceId,
      to: r.devices.id,
      optional: false,
    }),
    submitter: r.one.user({
      from: r.deviceVariants.submittedBy,
      to: r.user.id,
      alias: 'deviceVariantSubmitter',
    }),
    reviewer: r.one.user({
      from: r.deviceVariants.reviewedBy,
      to: r.user.id,
      alias: 'deviceVariantReviewer',
    }),
  },
  roms: {
    submitter: r.one.user({
      from: r.roms.submittedBy,
      to: r.user.id,
      alias: 'romSubmitter',
    }),
    reviewer: r.one.user({
      from: r.roms.reviewedBy,
      to: r.user.id,
      alias: 'romReviewer',
    }),
  },
  projects: {
    owner: r.one.user({
      from: r.projects.ownerId,
      to: r.user.id,
      optional: false,
    }),
    device: r.one.devices({
      from: r.projects.deviceId,
      to: r.devices.id,
      optional: false,
    }),
    rom: r.one.roms({
      from: r.projects.romId,
      to: r.roms.id,
      optional: false,
    }),
    releases: r.many.releases({
      from: r.projects.id,
      to: r.releases.projectId,
    }),
  },
  releases: {
    project: r.one.projects({
      from: r.releases.projectId,
      to: r.projects.id,
      optional: false,
    }),
    variants: r.many.deviceVariants({
      from: r.releases.id.through(r.releaseVariants.releaseId),
      to: r.deviceVariants.id.through(r.releaseVariants.variantId),
    }),
    files: r.many.releaseFiles({
      from: r.releases.id,
      to: r.releaseFiles.releaseId,
    }),
  },
  releaseFiles: {
    release: r.one.releases({
      from: r.releaseFiles.releaseId,
      to: r.releases.id,
      optional: false,
    }),
  },
}))

export { relations }
