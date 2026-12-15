'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Bug, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { createBugReport } from '@/actions/bug-reports'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useActionMutation } from '@/hooks/use-action-mutation'
import {
  type BugReportFormInput,
  bugReportFormSchema,
} from '@/lib/validation/bug-reports'

type Variant = { id: string; model: string; region: string | null }

type ReportFormProps = {
  releaseId: string
  variants: Variant[]
  onDone: () => void
}

// montado a cada abertura, então o form começa sempre vazio
const ReportForm = ({ releaseId, variants, onDone }: ReportFormProps) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<BugReportFormInput>({
    resolver: zodResolver(bugReportFormSchema, undefined, { raw: true }),
    defaultValues: { releaseId, variantId: '', title: '', description: '' },
  })

  const { mutate, isPending } = useActionMutation({
    action: createBugReport,
    successMessage: 'Report sent. Follow it in My requests.',
    setError,
    onSuccess: onDone,
  })

  // o item null aparece na lista e limpa a variante
  const variantItems = [
    { value: null, label: 'Not sure' },
    ...variants.map(({ id, model, region }) => ({
      value: id,
      label: region ? `${model} (${region})` : model,
    })),
  ]

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <FieldGroup>
          <Field data-invalid={!!errors.title}>
            <FieldLabel htmlFor="report-title">Title</FieldLabel>
            <Input
              id="report-title"
              placeholder="Bluetooth audio stutters"
              autoFocus
              aria-invalid={!!errors.title}
              disabled={isPending}
              {...register('title')}
            />
            <FieldError errors={[errors.title]} />
          </Field>
          {variants.length > 0 && (
            <Field data-invalid={!!errors.variantId}>
              <FieldLabel htmlFor="report-variant">Your variant</FieldLabel>
              <Controller
                control={control}
                name="variantId"
                render={({ field }) => (
                  <Select
                    items={variantItems}
                    value={field.value || null}
                    onValueChange={(value) => field.onChange(value ?? '')}
                    disabled={isPending}
                  >
                    <SelectTrigger
                      id="report-variant"
                      ref={field.ref}
                      className="w-full"
                      aria-invalid={!!errors.variantId}
                      onBlur={field.onBlur}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {variantItems.map(({ value, label }) => (
                        <SelectItem key={value ?? 'none'} value={value}>
                          {value ? (
                            <span className="font-mono">{label}</span>
                          ) : (
                            label
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldDescription>
                The model number of your device, if you know it.
              </FieldDescription>
              <FieldError errors={[errors.variantId]} />
            </Field>
          )}
          <Field data-invalid={!!errors.description}>
            <FieldLabel htmlFor="report-description">Description</FieldLabel>
            <Textarea
              id="report-description"
              rows={6}
              placeholder="What happens, steps to reproduce, logs..."
              aria-invalid={!!errors.description}
              disabled={isPending}
              {...register('description')}
            />
            <FieldDescription>Markdown is supported.</FieldDescription>
            <FieldError errors={[errors.description]} />
          </Field>
        </FieldGroup>
      </DialogBody>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isPending} />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          Send report
        </Button>
      </DialogFooter>
    </form>
  )
}

type ReportBugButtonProps = {
  releaseId: string
  variants: Variant[]
}

const ReportBugButton = ({ releaseId, variants }: ReportBugButtonProps) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Bug />
        Report a bug
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Report a bug</DialogTitle>
            <DialogDescription>
              Check the known bugs first. The maintainer reviews every report;
              you can follow it in{' '}
              <Link href="/dashboard/requests">My requests</Link>.
            </DialogDescription>
          </DialogHeader>
          <ReportForm
            releaseId={releaseId}
            variants={variants}
            onDone={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

export { ReportBugButton }
