'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Controller, useForm, useWatch } from 'react-hook-form'

import { saveBug } from '@/actions/bugs'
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
import { bugSeverities } from '@/db/schema'
import { useActionMutation } from '@/hooks/use-action-mutation'
import type { ActionResult } from '@/lib/action-result'
import { severityLabels } from '@/lib/labels'
import { type BugFormInput, bugFormSchema } from '@/lib/validation/bugs'

import type { BugRow, ProjectOption } from '../_lib/queries'

const severityItems = bugSeverities.map((value) => ({
  value,
  label: severityLabels[value],
}))

// o banco guarda null, os selects trabalham com ''. Com um único project, ele
// já vem escolhido; initial preenche o bug novo (report aceito, comentário)
const toFormValues = (
  bug: BugRow | undefined,
  projectOptions: ProjectOption[],
  initial?: Partial<BugFormInput>,
): BugFormInput => ({
  projectId:
    bug?.projectId ?? (projectOptions.length === 1 ? projectOptions[0].id : ''),
  title: bug?.title ?? '',
  description: bug?.description ?? '',
  severity: bug?.severity ?? 'medium',
  foundInId: bug?.foundInId ?? '',
  fixedInId: bug?.fixedInId ?? '',
  ...initial,
})

// bug novo vindo de outro lugar (report aceito, "Track as bug"): valores
// iniciais e a action que grava, no lugar do saveBug
type BugSource = {
  initial: Partial<BugFormInput>
  action: (data: BugFormInput) => Promise<ActionResult>
  submitLabel: string
  successMessage: string
}

type BugFormProps = {
  bug?: BugRow
  projectOptions: ProjectOption[]
  source?: BugSource
  onDone: () => void
  // no lugar do Cancel, quando o form é um passo de outro dialog
  onBack?: () => void
}

const BugForm = ({
  bug,
  projectOptions,
  source,
  onDone,
  onBack,
}: BugFormProps) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    setError,
    setValue,
  } = useForm<BugFormInput>({
    resolver: zodResolver(bugFormSchema, undefined, { raw: true }),
    defaultValues: toFormValues(bug, projectOptions, source?.initial),
  })

  const projectId = useWatch({ control, name: 'projectId' })
  const releases =
    projectOptions.find(({ id }) => id === projectId)?.releases ?? []

  const projectItems = projectOptions.map(({ id, name }) => ({
    value: id,
    label: name,
  }))

  const releaseItems = releases.map(({ id, versionTag }) => ({
    value: id,
    label: versionTag,
  }))

  // o item null aparece na lista e limpa a correção
  const fixedInItems = [
    { value: null, label: 'Not fixed yet' },
    ...releaseItems,
  ]

  const releaseHint = !projectId
    ? 'Select a project first.'
    : releases.length === 0
      ? 'This project has no releases yet.'
      : undefined

  const { mutate, isPending } = useActionMutation({
    action: source?.action ?? ((data: BugFormInput) => saveBug(data, bug?.id)),
    successMessage:
      source?.successMessage ?? (bug ? 'Bug updated.' : 'Bug added.'),
    setError,
    onSuccess: onDone,
  })

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors.projectId} className="sm:col-span-2">
            <FieldLabel htmlFor="bug-project">Project</FieldLabel>
            <Controller
              control={control}
              name="projectId"
              render={({ field }) => (
                <Select
                  items={projectItems}
                  value={field.value || null}
                  onValueChange={(value) => {
                    field.onChange(value ?? '')
                    // as releases são do project anterior
                    setValue('foundInId', '')
                    setValue('fixedInId', '')
                  }}
                  disabled={isPending}
                >
                  <SelectTrigger
                    id="bug-project"
                    ref={field.ref}
                    className="w-full"
                    aria-invalid={!!errors.projectId}
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projectItems.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[errors.projectId]} />
          </Field>
          <Field data-invalid={!!errors.title} className="sm:col-span-2">
            <FieldLabel htmlFor="bug-title">Title</FieldLabel>
            <Input
              id="bug-title"
              placeholder="Bluetooth audio stutters"
              autoFocus
              aria-invalid={!!errors.title}
              disabled={isPending}
              {...register('title')}
            />
            <FieldError errors={[errors.title]} />
          </Field>
          <Field data-invalid={!!errors.foundInId}>
            <FieldLabel htmlFor="bug-found-in">Found in</FieldLabel>
            <Controller
              control={control}
              name="foundInId"
              render={({ field }) => (
                <Select
                  items={releaseItems}
                  value={field.value || null}
                  onValueChange={(value) => field.onChange(value ?? '')}
                  disabled={isPending || releases.length === 0}
                >
                  <SelectTrigger
                    id="bug-found-in"
                    ref={field.ref}
                    className="w-full font-mono"
                    aria-invalid={!!errors.foundInId}
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="Select a release" />
                  </SelectTrigger>
                  <SelectContent>
                    {releaseItems.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        <span className="font-mono">{label}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {releaseHint && <FieldDescription>{releaseHint}</FieldDescription>}
            <FieldError errors={[errors.foundInId]} />
          </Field>
          <Field data-invalid={!!errors.fixedInId}>
            <FieldLabel htmlFor="bug-fixed-in">Fixed in</FieldLabel>
            <Controller
              control={control}
              name="fixedInId"
              render={({ field }) => (
                <Select
                  items={fixedInItems}
                  value={field.value || null}
                  onValueChange={(value) => field.onChange(value ?? '')}
                  disabled={isPending || releases.length === 0}
                >
                  <SelectTrigger
                    id="bug-fixed-in"
                    ref={field.ref}
                    className="w-full"
                    aria-invalid={!!errors.fixedInId}
                    onBlur={field.onBlur}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fixedInItems.map(({ value, label }) => (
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
            <FieldDescription>A later release than found in.</FieldDescription>
            <FieldError errors={[errors.fixedInId]} />
          </Field>
          <Field data-invalid={!!errors.severity}>
            <FieldLabel htmlFor="bug-severity">Severity</FieldLabel>
            <Controller
              control={control}
              name="severity"
              render={({ field }) => (
                <Select
                  items={severityItems}
                  value={field.value}
                  onValueChange={(value) => value && field.onChange(value)}
                  disabled={isPending}
                >
                  <SelectTrigger
                    id="bug-severity"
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
              )}
            />
            <FieldError errors={[errors.severity]} />
          </Field>
          <Field data-invalid={!!errors.description} className="sm:col-span-2">
            <FieldLabel htmlFor="bug-description">Description</FieldLabel>
            <Textarea
              id="bug-description"
              rows={6}
              placeholder="Steps to reproduce, workarounds..."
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
        {onBack ? (
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onBack}
          >
            Back
          </Button>
        ) : (
          <DialogClose
            render={<Button variant="outline" disabled={isPending} />}
          >
            Cancel
          </DialogClose>
        )}
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          {source?.submitLabel ?? (bug ? 'Save changes' : 'Add bug')}
        </Button>
      </DialogFooter>
    </form>
  )
}

type BugDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  bug?: BugRow
  projectOptions: ProjectOption[]
  source?: BugSource
  title?: string
  description?: string
}

const BugDialog = ({
  open,
  onOpenChange,
  bug,
  projectOptions,
  source,
  title,
  description,
}: BugDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title ?? (bug ? 'Edit bug' : 'New bug')}</DialogTitle>
          <DialogDescription>
            {description ??
              'A known issue of one of your projects, shown on its releases.'}
          </DialogDescription>
        </DialogHeader>
        <BugForm
          bug={bug}
          projectOptions={projectOptions}
          source={source}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

export { BugDialog, BugForm, type BugSource }
