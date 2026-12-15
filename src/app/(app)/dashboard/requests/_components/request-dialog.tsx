'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { createDeviceRequest } from '@/actions/device-requests'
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
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useActionMutation } from '@/hooks/use-action-mutation'
import {
  type DeviceRequestFormInput,
  deviceRequestFormSchema,
} from '@/lib/validation/device-requests'

// montado a cada abertura, então o form começa sempre vazio
const RequestForm = ({ onDone }: { onDone: () => void }) => {
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<DeviceRequestFormInput>({
    resolver: zodResolver(deviceRequestFormSchema, undefined, { raw: true }),
    defaultValues: { model: '', codename: '', message: '' },
  })

  const { mutate, isPending } = useActionMutation({
    action: createDeviceRequest,
    successMessage: 'Request sent. You will see the answer here.',
    setError,
    onSuccess: onDone,
  })

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <FieldGroup>
          <Field data-invalid={!!errors.model}>
            <FieldLabel htmlFor="request-model">Device</FieldLabel>
            <Input
              id="request-model"
              placeholder="Samsung Galaxy M23 5G"
              autoFocus
              aria-invalid={!!errors.model}
              disabled={isPending}
              {...register('model')}
            />
            <FieldError errors={[errors.model]} />
          </Field>
          <Field data-invalid={!!errors.codename}>
            <FieldLabel htmlFor="request-codename">Codename</FieldLabel>
            <Input
              id="request-codename"
              placeholder="m23xq"
              className="font-mono"
              aria-invalid={!!errors.codename}
              disabled={isPending}
              {...register('codename')}
            />
            <FieldDescription>Optional, if you know it.</FieldDescription>
            <FieldError errors={[errors.codename]} />
          </Field>
          <Field data-invalid={!!errors.message}>
            <FieldLabel htmlFor="request-message">Message</FieldLabel>
            <Textarea
              id="request-message"
              rows={4}
              placeholder="Model number, which ROM you are looking for..."
              aria-invalid={!!errors.message}
              disabled={isPending}
              {...register('message')}
            />
            <FieldDescription>Optional.</FieldDescription>
            <FieldError errors={[errors.message]} />
          </Field>
        </FieldGroup>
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

type RequestDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const RequestDialog = ({ open, onOpenChange }: RequestDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request a device</DialogTitle>
          <DialogDescription>
            Ask for a device that is not in the catalog yet. An admin reviews
            every request.
          </DialogDescription>
        </DialogHeader>
        <RequestForm onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

export { RequestDialog }
