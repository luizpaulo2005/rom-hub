'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'

import {
  acceptMaintainerRequest,
  rejectMaintainerRequest,
} from '@/actions/maintainer-requests'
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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { useActionMutation } from '@/hooks/use-action-mutation'
import { formatDate } from '@/lib/date'
import { submitterLabel } from '@/lib/submitter-label'
import {
  type MaintainerReviewFormInput,
  maintainerReviewFormSchema,
} from '@/lib/validation/maintainer-requests'

import type { QueueMaintainerRequest } from '../_lib/queries'
import { DetailList } from './item-details'

type ReviewFormProps = {
  request: QueueMaintainerRequest
  onDone: () => void
}

// um recado só serve aos dois botões: opcional no aceite, obrigatório na
// recusa. Montado a cada abertura, então começa vazio
const ReviewForm = ({ request, onDone }: ReviewFormProps) => {
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<MaintainerReviewFormInput>({
    resolver: zodResolver(maintainerReviewFormSchema, undefined, { raw: true }),
    defaultValues: { response: '' },
  })

  const accept = useActionMutation({
    action: (data: MaintainerReviewFormInput) =>
      acceptMaintainerRequest(request.id, data),
    successMessage: 'Request accepted. They are a maintainer now.',
    setError,
    onSuccess: onDone,
  })

  const reject = useActionMutation({
    action: (data: MaintainerReviewFormInput) =>
      rejectMaintainerRequest(request.id, data),
    successMessage: 'Request rejected.',
    setError,
    onSuccess: onDone,
  })

  const isPending = accept.isPending || reject.isPending

  const handleReject = handleSubmit((data) => {
    if (!data.response.trim()) {
      setError('response', { message: 'Tell the requester why' })
      return
    }

    reject.mutate(data)
  })

  return (
    <form
      className="contents"
      onSubmit={handleSubmit((data) => accept.mutate(data))}
    >
      <DialogBody className="flex flex-col gap-6">
        <DetailList
          details={[
            { label: 'User', value: submitterLabel(request.submitter) },
            {
              label: 'Member since',
              value:
                request.submitter && formatDate(request.submitter.createdAt),
            },
          ]}
        />
        <Separator />
        {request.message ? (
          <p className="text-sm whitespace-pre-line">{request.message}</p>
        ) : (
          <p className="text-muted-foreground text-sm">No message.</p>
        )}
        <Separator />
        <Field data-invalid={!!errors.response}>
          <FieldLabel htmlFor="maintainer-response">Note</FieldLabel>
          <Textarea
            id="maintainer-response"
            placeholder="Message to the requester."
            aria-invalid={!!errors.response}
            disabled={isPending}
            {...register('response')}
          />
          <FieldDescription>
            Optional to accept, required to reject.
          </FieldDescription>
          <FieldError errors={[errors.response]} />
        </Field>
      </DialogBody>
      <DialogFooter>
        <Button
          type="button"
          variant="destructive"
          disabled={isPending}
          onClick={handleReject}
        >
          {reject.isPending && <Loader2 className="animate-spin" />}
          Reject
        </Button>
        <Button type="submit" disabled={isPending}>
          {accept.isPending && <Loader2 className="animate-spin" />}
          Accept
        </Button>
      </DialogFooter>
    </form>
  )
}

type MaintainerReviewDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  request?: QueueMaintainerRequest
}

const MaintainerReviewDialog = ({
  open,
  onOpenChange,
  request,
}: MaintainerReviewDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Review maintainer request</DialogTitle>
          <DialogDescription>
            Accepting makes them a maintainer right away.
          </DialogDescription>
        </DialogHeader>
        {request && (
          <ReviewForm
            key={request.id}
            request={request}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

export { MaintainerReviewDialog }
