'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { useForm } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import type { CatalogKind } from '@/lib/catalog-review'
import { submitAction } from '@/lib/submit-action'
import { type RejectFormInput, rejectFormSchema } from '@/lib/validation/review'

import { approveItem, rejectItem } from '../_actions/review'

type ReviewPanelProps = {
  kind: CatalogKind
  itemId: string
  blockedReason?: string | null
  children: ReactNode
  onDone: () => void
}

// conteúdo do dialog; montado a cada abertura, então começa sempre no modo
// de revisão com o motivo vazio
const ReviewPanel = ({
  kind,
  itemId,
  blockedReason,
  children,
  onDone,
}: ReviewPanelProps) => {
  const [isRejecting, setIsRejecting] = useState(false)
  const [isApproving, setIsApproving] = useState(false)
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<RejectFormInput>({
    resolver: zodResolver(rejectFormSchema, undefined, { raw: true }),
    defaultValues: { rejectionReason: '' },
  })

  const isBusy = isApproving || isSubmitting

  const handleApprove = async () => {
    setIsApproving(true)
    const approved = await submitAction(
      () => approveItem(kind, itemId),
      null,
      'Approved.',
    )
    setIsApproving(false)

    if (approved) onDone()
  }

  const handleReject = async (data: RejectFormInput) => {
    const rejected = await submitAction(
      () => rejectItem(kind, itemId, data),
      setError,
      'Rejected. The author can edit and resubmit it.',
    )

    if (rejected) onDone()
  }

  return (
    <form className="contents" onSubmit={handleSubmit(handleReject)}>
      <DialogBody className="flex flex-col gap-6">
        {children}
        {blockedReason && !isRejecting && (
          <p className="bg-muted text-muted-foreground rounded-lg p-3 text-sm">
            {blockedReason}
          </p>
        )}
        {isRejecting && (
          <Field data-invalid={!!errors.rejectionReason}>
            <FieldLabel htmlFor="rejection-reason">
              Reason for rejection
            </FieldLabel>
            <Textarea
              id="rejection-reason"
              placeholder="Tell the author what to fix."
              autoFocus
              aria-invalid={!!errors.rejectionReason}
              disabled={isBusy}
              {...register('rejectionReason')}
            />
            <FieldError errors={[errors.rejectionReason]} />
          </Field>
        )}
      </DialogBody>
      <DialogFooter>
        {isRejecting ? (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => setIsRejecting(false)}
            >
              Back
            </Button>
            <Button type="submit" variant="destructive" disabled={isBusy}>
              {isSubmitting && <Loader2 className="animate-spin" />}
              Reject
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => setIsRejecting(true)}
            >
              Reject
            </Button>
            <Button
              type="button"
              disabled={isBusy || !!blockedReason}
              onClick={handleApprove}
            >
              {isApproving && <Loader2 className="animate-spin" />}
              Approve
            </Button>
          </>
        )}
      </DialogFooter>
    </form>
  )
}

type ReviewDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  kind: CatalogKind
  itemId?: string
  title: string
  description: string
  blockedReason?: string | null
  className?: string
  children: ReactNode
}

const ReviewDialog = ({
  open,
  onOpenChange,
  kind,
  itemId,
  title,
  description,
  blockedReason,
  className,
  children,
}: ReviewDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={className ?? 'sm:max-w-md'}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {itemId && (
          <ReviewPanel
            kind={kind}
            itemId={itemId}
            blockedReason={blockedReason}
            onDone={() => onOpenChange(false)}
          >
            {children}
          </ReviewPanel>
        )}
      </DialogContent>
    </Dialog>
  )
}

export { ReviewDialog }
