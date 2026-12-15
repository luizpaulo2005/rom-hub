'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'

import { saveNotice } from '@/actions/notices'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { noticeSeverities } from '@/db/schema'
import { useActionMutation } from '@/hooks/use-action-mutation'
import { timeZone, toDateTimeInput } from '@/lib/date'
import { noticeSeverityLabels } from '@/lib/labels'
import {
  type NoticeFormInput,
  noticeFormSchema,
} from '@/lib/validation/notices'

import type { NoticeRow } from '../_lib/queries'

const severityItems = noticeSeverities.map((value) => ({
  value,
  label: noticeSeverityLabels[value],
}))

const severityHints: Record<NoticeFormInput['severity'], string> = {
  info: 'Shown on the status page only.',
  maintenance: 'Shown on the status page only.',
  warning: 'Also shown as a banner on every page while active.',
  critical:
    'Also shown as a banner on every page while active, above warnings.',
}

// datas no formato do <input type="datetime-local">, no fuso do site; aviso
// novo começa agora e não tem fim
const toFormValues = (notice?: NoticeRow): NoticeFormInput => ({
  title: notice?.title ?? '',
  body: notice?.body ?? '',
  severity: notice?.severity ?? 'info',
  startsAt: toDateTimeInput(notice?.startsAt ?? new Date()),
  endsAt: notice?.endsAt ? toDateTimeInput(notice.endsAt) : '',
  pinned: notice?.pinned ?? false,
})

type NoticeFormProps = {
  notice?: NoticeRow
  onDone: () => void
}

const NoticeForm = ({ notice, onDone }: NoticeFormProps) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<NoticeFormInput>({
    resolver: zodResolver(noticeFormSchema, undefined, { raw: true }),
    defaultValues: toFormValues(notice),
  })

  const { mutate, isPending } = useActionMutation({
    action: (data: NoticeFormInput) => saveNotice(data, notice?.id),
    successMessage: notice ? 'Notice updated.' : 'Notice published.',
    setError,
    onSuccess: onDone,
  })

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors.title} className="sm:col-span-2">
            <FieldLabel htmlFor="notice-title">Title</FieldLabel>
            <Input
              id="notice-title"
              placeholder="Scheduled maintenance"
              autoFocus
              aria-invalid={!!errors.title}
              disabled={isPending}
              {...register('title')}
            />
            <FieldError errors={[errors.title]} />
          </Field>
          <Field data-invalid={!!errors.severity} className="sm:col-span-2">
            <FieldLabel htmlFor="notice-severity">Severity</FieldLabel>
            <Controller
              control={control}
              name="severity"
              render={({ field }) => (
                <>
                  <Select
                    items={severityItems}
                    value={field.value}
                    onValueChange={(value) => value && field.onChange(value)}
                    disabled={isPending}
                  >
                    <SelectTrigger
                      id="notice-severity"
                      ref={field.ref}
                      className="w-full"
                      onBlur={field.onBlur}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {severityItems.map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>
                    {severityHints[field.value]}
                  </FieldDescription>
                </>
              )}
            />
            <FieldError errors={[errors.severity]} />
          </Field>
          <Field data-invalid={!!errors.startsAt}>
            <FieldLabel htmlFor="notice-starts-at">Starts</FieldLabel>
            <Input
              id="notice-starts-at"
              type="datetime-local"
              aria-invalid={!!errors.startsAt}
              disabled={isPending}
              {...register('startsAt')}
            />
            <FieldError errors={[errors.startsAt]} />
          </Field>
          <Field data-invalid={!!errors.endsAt}>
            <FieldLabel htmlFor="notice-ends-at">Ends</FieldLabel>
            <Input
              id="notice-ends-at"
              type="datetime-local"
              aria-invalid={!!errors.endsAt}
              disabled={isPending}
              {...register('endsAt')}
            />
            <FieldDescription>Optional. Empty = until ended.</FieldDescription>
            <FieldError errors={[errors.endsAt]} />
          </Field>
          <FieldDescription className="sm:col-span-2">
            Times are in {timeZone}.
          </FieldDescription>
          <Field data-invalid={!!errors.body} className="sm:col-span-2">
            <FieldLabel htmlFor="notice-body">Message</FieldLabel>
            <Textarea
              id="notice-body"
              rows={5}
              placeholder="What happens, what is affected, what users should do..."
              aria-invalid={!!errors.body}
              disabled={isPending}
              {...register('body')}
            />
            <FieldDescription>
              Optional. Markdown is supported.
            </FieldDescription>
            <FieldError errors={[errors.body]} />
          </Field>
          <Controller
            control={control}
            name="pinned"
            render={({ field }) => (
              <Field orientation="horizontal" className="sm:col-span-2">
                <Checkbox
                  id="notice-pinned"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked)}
                  disabled={isPending}
                />
                <FieldLabel htmlFor="notice-pinned" className="font-normal">
                  Pin to the top of the status page
                </FieldLabel>
              </Field>
            )}
          />
        </FieldGroup>
      </DialogBody>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isPending} />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          {notice ? 'Save changes' : 'Publish notice'}
        </Button>
      </DialogFooter>
    </form>
  )
}

type NoticeDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  notice?: NoticeRow
}

const NoticeDialog = ({ open, onOpenChange, notice }: NoticeDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{notice ? 'Edit notice' : 'New notice'}</DialogTitle>
          <DialogDescription>
            An announcement for everyone visiting rom.hub.
          </DialogDescription>
        </DialogHeader>
        <NoticeForm notice={notice} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

export { NoticeDialog }
