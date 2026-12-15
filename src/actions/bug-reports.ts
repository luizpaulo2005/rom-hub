'use server'

import { and, count, eq, gt } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { getUserIdWithPermission } from '@/auth/permission'
import { db } from '@/db'
import { bugReports, bugs } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'
import { checkBug } from '@/lib/bug-checks'
import { invalidInput } from '@/lib/catalog-submission'
import { publicRelease } from '@/lib/public'
import {
  type BugReportFormInput,
  bugReportFormSchema,
  type DuplicateReportFormInput,
  duplicateReportFormSchema,
  type RejectReportFormInput,
  rejectReportFormSchema,
} from '@/lib/validation/bug-reports'
import { type BugFormInput, bugFormSchema } from '@/lib/validation/bugs'

// regra 14: até 5 reports por hora por conta
// ponytail: janela fixa contada no banco, como a dos comentários
const rateLimitWindowMs = 60 * 60 * 1000
const maxReportsPerWindow = 5

const notAllowed: ActionResult = {
  ok: false,
  error: 'You are not allowed to do this.',
}

const alreadyReviewed: ActionResult = {
  ok: false,
  error: 'This report was not found or was already reviewed.',
}

const isUuid = (id: string) => z.uuid().safeParse(id).success

const isRateLimited = async (reporterId: string) => {
  const since = new Date(Date.now() - rateLimitWindowMs)

  const [{ total }] = await db
    .select({ total: count() })
    .from(bugReports)
    .where(
      and(
        eq(bugReports.reporterId, reporterId),
        gt(bugReports.createdAt, since),
      ),
    )

  return total >= maxReportsPerWindow
}

// regra 14: só em release publicada de project público; a variante, se
// informada, é uma das variantes da release
const createBugReport = async (
  input: BugReportFormInput,
): Promise<ActionResult> => {
  const reporterId = await getUserIdWithPermission({ bugReport: ['create'] })

  if (!reporterId) return notAllowed

  const parsed = bugReportFormSchema.safeParse(input)

  if (!parsed.success) return invalidInput

  const report = parsed.data

  const release = await db.query.releases.findFirst({
    where: { id: report.releaseId, ...publicRelease },
    columns: { id: true },
    with: { variants: { columns: { id: true } } },
  })

  if (!release) {
    return { ok: false, error: 'This release is not available.' }
  }

  if (
    report.variantId &&
    !release.variants.some(({ id }) => id === report.variantId)
  ) {
    return {
      ok: false,
      error: 'Select one of the variants of this release.',
      fieldErrors: { variantId: 'This variant is not available' },
    }
  }

  if (await isRateLimited(reporterId)) {
    return {
      ok: false,
      error: 'You sent too many reports. Try again in an hour.',
    }
  }

  await db.insert(bugReports).values({ ...report, reporterId })

  refresh()

  return { ok: true }
}

// quem reportou cancela enquanto ainda não houve triagem
const cancelBugReport = async (id: string): Promise<ActionResult> => {
  const reporterId = await getUserIdWithPermission({ bugReport: ['create'] })

  if (!reporterId) return notAllowed
  if (!isUuid(id)) return invalidInput

  const [deleted] = await db
    .delete(bugReports)
    .where(
      and(
        eq(bugReports.id, id),
        eq(bugReports.reporterId, reporterId),
        eq(bugReports.status, 'pending'),
      ),
    )
    .returning({ id: bugReports.id })

  if (!deleted) return alreadyReviewed

  refresh()

  return { ok: true }
}

// regra 14: só o dono do project faz a triagem, e só de report pending
const getPendingReport = async (id: string) => {
  const userId = await getUserIdWithPermission({ project: ['update'] })

  if (!userId || !isUuid(id)) return null

  const report = await db.query.bugReports.findFirst({
    where: {
      id,
      status: 'pending',
      release: { project: { ownerId: userId } },
    },
    columns: { id: true },
    with: { release: { columns: { projectId: true } } },
  })

  return report ? { userId, projectId: report.release.projectId } : null
}

// o where em status pending garante que duas triagens ao mesmo tempo não se
// sobrescrevem
const reviewReport = (
  id: string,
  values: Pick<
    typeof bugReports.$inferInsert,
    'status' | 'bugId' | 'rejectionReason'
  >,
  tx: Pick<typeof db, 'update'> = db,
) =>
  tx
    .update(bugReports)
    .set({ ...values, reviewedAt: new Date() })
    .where(and(eq(bugReports.id, id), eq(bugReports.status, 'pending')))
    .returning({ id: bugReports.id })

// accept: cria o bug preenchido pelo dono, no project da release reportada;
// o report aceito fica ligado ao bug e é a origem dele
const acceptBugReport = async (
  id: string,
  input: BugFormInput,
): Promise<ActionResult> => {
  const pending = await getPendingReport(id)

  if (!pending) return alreadyReviewed

  const parsed = bugFormSchema.safeParse(input)

  if (!parsed.success) return invalidInput

  const bug = parsed.data

  if (bug.projectId !== pending.projectId) {
    return {
      ok: false,
      error: 'The bug must be in the project of the reported release.',
      fieldErrors: { projectId: 'Must be the reported project' },
    }
  }

  const error = await checkBug(bug, pending.userId)

  if (error) return error

  const accepted = await db.transaction(async (tx) => {
    const [reviewed] = await reviewReport(
      id,
      { status: 'accepted', bugId: null, rejectionReason: null },
      tx,
    )

    if (!reviewed) return false

    const [created] = await tx
      .insert(bugs)
      .values(bug)
      .returning({ id: bugs.id })

    await tx
      .update(bugReports)
      .set({ bugId: created.id })
      .where(eq(bugReports.id, id))

    return true
  })

  if (!accepted) return alreadyReviewed

  refresh()

  return { ok: true }
}

// duplicate: liga o report a um bug que o project já tem
const markReportDuplicate = async (
  id: string,
  input: DuplicateReportFormInput,
): Promise<ActionResult> => {
  const pending = await getPendingReport(id)

  if (!pending) return alreadyReviewed

  const parsed = duplicateReportFormSchema.safeParse(input)

  if (!parsed.success) return invalidInput

  const { bugId } = parsed.data

  const bug = await db.query.bugs.findFirst({
    where: { id: bugId, projectId: pending.projectId },
    columns: { id: true },
  })

  if (!bug) {
    return {
      ok: false,
      error: 'Select a bug of this project.',
      fieldErrors: { bugId: 'This bug is not available' },
    }
  }

  const [reviewed] = await reviewReport(id, {
    status: 'duplicate',
    bugId,
    rejectionReason: null,
  })

  if (!reviewed) return alreadyReviewed

  refresh()

  return { ok: true }
}

const rejectBugReport = async (
  id: string,
  input: RejectReportFormInput,
): Promise<ActionResult> => {
  const pending = await getPendingReport(id)

  if (!pending) return alreadyReviewed

  const parsed = rejectReportFormSchema.safeParse(input)

  if (!parsed.success) return invalidInput

  const [reviewed] = await reviewReport(id, {
    status: 'rejected',
    bugId: null,
    rejectionReason: parsed.data.rejectionReason,
  })

  if (!reviewed) return alreadyReviewed

  refresh()

  return { ok: true }
}

export {
  acceptBugReport,
  cancelBugReport,
  createBugReport,
  markReportDuplicate,
  rejectBugReport,
}
