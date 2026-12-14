import { getSession, hasPermission } from '@/auth/permission'
import { type ApprovalStatus, editableStatuses } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'

type Submitter = { userId: string; canReview: boolean }

// quem envia precisa de catalog:submit; quem também revisa (admin) tem o
// envio aprovado na hora
const getSubmitter = async (): Promise<Submitter | null> => {
  const session = await getSession()

  if (!session) return null

  const { id, role } = session.user

  if (!(await hasPermission(role, { catalog: ['submit'] }))) return null

  return {
    userId: id,
    canReview: await hasPermission(role, { catalog: ['review'] }),
  }
}

// campos de aprovação gravados a cada envio; editar um item pending ou
// rejected volta ele para pending e limpa o motivo da rejeição
const submissionFields = ({ userId, canReview }: Submitter) =>
  canReview
    ? {
        approvalStatus: 'approved' as ApprovalStatus,
        reviewedBy: userId,
        reviewedAt: new Date(),
        rejectionReason: null,
      }
    : {
        approvalStatus: 'pending' as ApprovalStatus,
        reviewedBy: null,
        reviewedAt: null,
        rejectionReason: null,
      }

const forbidden: ActionResult = {
  ok: false,
  error: 'You are not allowed to submit to the catalog.',
}

const invalidInput: ActionResult = {
  ok: false,
  error: 'Some fields are invalid. Check the form and try again.',
}

const notEditable: ActionResult = {
  ok: false,
  error: 'This submission was not found or can no longer be edited.',
}

const alreadyTaken = (fieldErrors: Record<string, string>): ActionResult => ({
  ok: false,
  error: 'Some values are already taken.',
  fieldErrors,
})

export {
  alreadyTaken,
  editableStatuses,
  forbidden,
  getSubmitter,
  invalidInput,
  notEditable,
  type Submitter,
  submissionFields,
}
