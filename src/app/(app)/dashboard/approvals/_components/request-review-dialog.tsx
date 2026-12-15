'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import {
  acceptDeviceRequest,
  rejectDeviceRequest,
} from '@/actions/device-requests'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { useActionMutation } from '@/hooks/use-action-mutation'
import { submitterLabel } from '@/lib/submitter-label'
import {
  type AcceptRequestFormInput,
  acceptRequestFormSchema,
  type RejectRequestFormInput,
  rejectRequestFormSchema,
} from '@/lib/validation/device-requests'

import type { DeviceOption, QueueRequest } from '../_lib/queries'
import { DetailList } from './item-details'

type FormProps = {
  request: QueueRequest
  onBack: () => void
  onDone: () => void
}

type AcceptFormProps = FormProps & { deviceOptions: DeviceOption[] }

const AcceptForm = ({
  request,
  deviceOptions,
  onBack,
  onDone,
}: AcceptFormProps) => {
  // o codename informado no pedido já escolhe o device, quando ele existe
  const match = deviceOptions.find(
    ({ codename }) => codename === request.codename,
  )

  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<AcceptRequestFormInput>({
    resolver: zodResolver(acceptRequestFormSchema, undefined, { raw: true }),
    defaultValues: { deviceId: match?.id ?? '', response: '' },
  })

  const { mutate, isPending } = useActionMutation({
    action: (data: AcceptRequestFormInput) =>
      acceptDeviceRequest(request.id, data),
    successMessage: 'Request accepted.',
    setError,
    onSuccess: onDone,
  })

  // o item null aparece na lista e limpa o device
  const deviceItems = [
    { value: null, label: 'Not in the catalog yet' },
    ...deviceOptions.map(({ id, marketName, codename }) => ({
      value: id,
      label: `${marketName} (${codename})`,
    })),
  ]

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody className="flex flex-col gap-6">
        <Field data-invalid={!!errors.deviceId}>
          <FieldLabel htmlFor="request-device">Catalog device</FieldLabel>
          <Controller
            control={control}
            name="deviceId"
            render={({ field }) => (
              <Select
                items={deviceItems}
                value={field.value || null}
                onValueChange={(value) => field.onChange(value ?? '')}
                disabled={isPending}
              >
                <SelectTrigger
                  id="request-device"
                  ref={field.ref}
                  className="w-full"
                  aria-invalid={!!errors.deviceId}
                  onBlur={field.onBlur}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {deviceItems.map(({ value, label }) => (
                    <SelectItem key={value ?? 'none'} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldDescription>
            The requester gets a link to it. Missing? Add it in{' '}
            <Link
              href="/dashboard/catalog"
              className="text-foreground underline underline-offset-4"
            >
              Catalog
            </Link>{' '}
            first.
          </FieldDescription>
          <FieldError errors={[errors.deviceId]} />
        </Field>
        <Field data-invalid={!!errors.response}>
          <FieldLabel htmlFor="request-response">Note</FieldLabel>
          <Textarea
            id="request-response"
            placeholder="Optional message to the requester."
            aria-invalid={!!errors.response}
            disabled={isPending}
            {...register('response')}
          />
          <FieldError errors={[errors.response]} />
        </Field>
      </DialogBody>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onBack}
        >
          Back
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          Accept
        </Button>
      </DialogFooter>
    </form>
  )
}

const RejectForm = ({ request, onBack, onDone }: FormProps) => {
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<RejectRequestFormInput>({
    resolver: zodResolver(rejectRequestFormSchema, undefined, { raw: true }),
    defaultValues: { response: '' },
  })

  const { mutate, isPending } = useActionMutation({
    action: (data: RejectRequestFormInput) =>
      rejectDeviceRequest(request.id, data),
    successMessage: 'Request rejected.',
    setError,
    onSuccess: onDone,
  })

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <Field data-invalid={!!errors.response}>
          <FieldLabel htmlFor="request-reason">Reason for rejection</FieldLabel>
          <Textarea
            id="request-reason"
            placeholder="Tell the requester why."
            autoFocus
            aria-invalid={!!errors.response}
            disabled={isPending}
            {...register('response')}
          />
          <FieldError errors={[errors.response]} />
        </Field>
      </DialogBody>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onBack}
        >
          Back
        </Button>
        <Button type="submit" variant="destructive" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          Reject
        </Button>
      </DialogFooter>
    </form>
  )
}

type Mode = 'review' | 'accept' | 'reject'

type ReviewPanelProps = {
  request: QueueRequest
  deviceOptions: DeviceOption[]
  onDone: () => void
}

// montado a cada abertura, então começa sempre no resumo do pedido
const ReviewPanel = ({ request, deviceOptions, onDone }: ReviewPanelProps) => {
  const [mode, setMode] = useState<Mode>('review')
  const onBack = () => setMode('review')

  if (mode === 'accept') {
    return (
      <AcceptForm
        request={request}
        deviceOptions={deviceOptions}
        onBack={onBack}
        onDone={onDone}
      />
    )
  }

  if (mode === 'reject') {
    return <RejectForm request={request} onBack={onBack} onDone={onDone} />
  }

  return (
    <>
      <DialogBody className="flex flex-col gap-6">
        <DetailList
          details={[
            { label: 'Device', value: request.model },
            {
              label: 'Codename',
              value: request.codename && (
                <span className="font-mono">{request.codename}</span>
              ),
            },
          ]}
        />
        {request.message && (
          <>
            <Separator />
            <p className="text-sm whitespace-pre-line">{request.message}</p>
          </>
        )}
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" onClick={() => setMode('reject')}>
          Reject
        </Button>
        <Button onClick={() => setMode('accept')}>Accept</Button>
      </DialogFooter>
    </>
  )
}

type RequestReviewDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  request?: QueueRequest
  deviceOptions: DeviceOption[]
}

const RequestReviewDialog = ({
  open,
  onOpenChange,
  request,
  deviceOptions,
}: RequestReviewDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Review device request</DialogTitle>
          <DialogDescription>
            Requested by {submitterLabel(request?.submitter ?? null)}.
          </DialogDescription>
        </DialogHeader>
        {request && (
          <ReviewPanel
            key={request.id}
            request={request}
            deviceOptions={deviceOptions}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

export { RequestReviewDialog }
