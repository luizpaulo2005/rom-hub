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
    projects: r.many.projects({
      from: r.devices.id,
      to: r.projects.deviceId,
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
    projects: r.many.projects({
      from: r.roms.id,
      to: r.projects.romId,
    }),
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
    bugs: r.many.bugs({
      from: r.projects.id,
      to: r.bugs.projectId,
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
    checks: r.many.releaseChecks({
      from: r.releases.id,
      to: r.releaseChecks.releaseId,
    }),
  },
  releaseFiles: {
    release: r.one.releases({
      from: r.releaseFiles.releaseId,
      to: r.releases.id,
      optional: false,
    }),
  },
  releaseChecks: {
    release: r.one.releases({
      from: r.releaseChecks.releaseId,
      to: r.releases.id,
      optional: false,
    }),
  },
  deviceRequests: {
    submitter: r.one.user({
      from: r.deviceRequests.userId,
      to: r.user.id,
      alias: 'deviceRequestSubmitter',
    }),
    reviewer: r.one.user({
      from: r.deviceRequests.reviewedBy,
      to: r.user.id,
      alias: 'deviceRequestReviewer',
    }),
    device: r.one.devices({
      from: r.deviceRequests.deviceId,
      to: r.devices.id,
    }),
  },
  auditLogs: {
    actor: r.one.user({
      from: r.auditLogs.actorId,
      to: r.user.id,
      alias: 'auditLogActor',
    }),
  },
  maintainerRequests: {
    submitter: r.one.user({
      from: r.maintainerRequests.userId,
      to: r.user.id,
      alias: 'maintainerRequestSubmitter',
    }),
  },
  activities: {
    actor: r.one.user({
      from: r.activities.actorId,
      to: r.user.id,
      alias: 'activityActor',
    }),
    project: r.one.projects({
      from: r.activities.projectId,
      to: r.projects.id,
      optional: false,
    }),
    release: r.one.releases({
      from: r.activities.releaseId,
      to: r.releases.id,
    }),
  },
  comments: {
    author: r.one.user({
      from: r.comments.authorId,
      to: r.user.id,
      alias: 'commentAuthor',
    }),
    project: r.one.projects({
      from: r.comments.projectId,
      to: r.projects.id,
      optional: false,
    }),
    release: r.one.releases({
      from: r.comments.releaseId,
      to: r.releases.id,
    }),
    trackedBug: r.one.bugs({
      from: r.comments.id,
      to: r.bugs.sourceCommentId,
      alias: 'bugSourceComment',
    }),
  },
  bugReports: {
    reporter: r.one.user({
      from: r.bugReports.reporterId,
      to: r.user.id,
      alias: 'bugReportReporter',
    }),
    release: r.one.releases({
      from: r.bugReports.releaseId,
      to: r.releases.id,
      optional: false,
    }),
    variant: r.one.deviceVariants({
      from: r.bugReports.variantId,
      to: r.deviceVariants.id,
    }),
    bug: r.one.bugs({
      from: r.bugReports.bugId,
      to: r.bugs.id,
      alias: 'bugReportBug',
    }),
  },
  bugs: {
    project: r.one.projects({
      from: r.bugs.projectId,
      to: r.projects.id,
      optional: false,
    }),
    foundIn: r.one.releases({
      from: r.bugs.foundInId,
      to: r.releases.id,
      alias: 'bugFoundIn',
    }),
    fixedIn: r.one.releases({
      from: r.bugs.fixedInId,
      to: r.releases.id,
      alias: 'bugFixedIn',
    }),
    sourceComment: r.one.comments({
      from: r.bugs.sourceCommentId,
      to: r.comments.id,
      alias: 'bugSourceComment',
    }),
    reports: r.many.bugReports({
      from: r.bugs.id,
      to: r.bugReports.bugId,
      alias: 'bugReportBug',
    }),
  },
}))

export { relations }
