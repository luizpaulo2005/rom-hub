'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { createMaintainerRequest } from '@/actions/maintainer-requests'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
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
import { Textarea } from '@/components/ui/textarea'
import { useActionMutation } from '@/hooks/use-action-mutation'
import {
  type MaintainerRequestFormInput,
  maintainerRequestFormSchema,
} from '@/lib/validation/maintainer-requests'

// montado a cada abertura, então o form começa sempre vazio
const MaintainerRequestForm = ({ onDone }: { onDone: () => void }) => {
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<MaintainerRequestFormInput>({
    resolver: zodResolver(maintainerRequestFormSchema, undefined, {
      raw: true,
    }),
    defaultValues: { message: '' },
  })

  const { mutate, isPending } = useActionMutation({
    action: createMaintainerRequest,
    successMessage: 'Request sent. You will see the answer here.',
    setError,
    onSuccess: onDone,
  })

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <Field data-invalid={!!errors.message}>
          <FieldLabel htmlFor="maintainer-message">Message</FieldLabel>
          <Textarea
            id="maintainer-message"
            rows={5}
            placeholder="Who you are, which ROMs or devices you maintain, links to your work..."
            autoFocus
            aria-invalid={!!errors.message}
            disabled={isPending}
            {...register('message')}
          />
          <FieldDescription>Optional.</FieldDescription>
          <FieldError errors={[errors.message]} />
        </Field>
      </DialogBody>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isPending} />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          Send request
        </Button>
      </DialogFooter>
    </form>
  )
}

type MaintainerRequestDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const MaintainerRequestDialog = ({
  open,
  onOpenChange,
}: MaintainerRequestDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Become a maintainer</DialogTitle>
          <DialogDescription>
            Maintainers publish their own projects and releases. An admin
            reviews every request.
          </DialogDescription>
        </DialogHeader>
        <MaintainerRequestForm onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

export { MaintainerRequestDialog }
