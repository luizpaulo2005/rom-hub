'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import {
  acceptBugReport,
  markReportDuplicate,
  rejectBugReport,
} from '@/actions/bug-reports'
import { MarkdownContent } from '@/components/markdown'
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
  type DuplicateReportFormInput,
  duplicateReportFormSchema,
  type RejectReportFormInput,
  rejectReportFormSchema,
} from '@/lib/validation/bug-reports'

import { DetailList } from '../../approvals/_components/item-details'
import type { BugRow, ProjectOption, ReportRow } from '../_lib/queries'
import { BugForm } from './bug-dialog'

type FormProps = {
  report: ReportRow
  onBack: () => void
  onDone: () => void
}

const DuplicateForm = ({
  report,
  bugs,
  onBack,
  onDone,
}: FormProps & { bugs: BugRow[] }) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    setError,
  } = useForm<DuplicateReportFormInput>({
    resolver: zodResolver(duplicateReportFormSchema, undefined, { raw: true }),
    defaultValues: { bugId: '' },
  })

  const { mutate, isPending } = useActionMutation({
    action: (data: DuplicateReportFormInput) =>
      markReportDuplicate(report.id, data),
    successMessage: 'Report marked as duplicate.',
    setError,
    onSuccess: onDone,
  })

  const bugItems = bugs.map(({ id, title }) => ({ value: id, label: title }))

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <Field data-invalid={!!errors.bugId}>
          <FieldLabel htmlFor="report-duplicate-of">Duplicate of</FieldLabel>
          <Controller
            control={control}
            name="bugId"
            render={({ field }) => (
              <Select
                items={bugItems}
                value={field.value || null}
                onValueChange={(value) => field.onChange(value ?? '')}
                disabled={isPending || bugItems.length === 0}
              >
                <SelectTrigger
                  id="report-duplicate-of"
                  ref={field.ref}
                  className="w-full"
                  aria-invalid={!!errors.bugId}
                  onBlur={field.onBlur}
                >
                  <SelectValue placeholder="Select a bug" />
                </SelectTrigger>
                <SelectContent>
                  {bugItems.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldDescription>
            {bugItems.length === 0
              ? 'This project has no bugs yet. Accept the report instead.'
              : 'The reporter sees which bug it was linked to.'}
          </FieldDescription>
          <FieldError errors={[errors.bugId]} />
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
        <Button type="submit" disabled={isPending || bugItems.length === 0}>
          {isPending && <Loader2 className="animate-spin" />}
          Mark as duplicate
        </Button>
      </DialogFooter>
    </form>
  )
}

const RejectForm = ({ report, onBack, onDone }: FormProps) => {
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<RejectReportFormInput>({
    resolver: zodResolver(rejectReportFormSchema, undefined, { raw: true }),
    defaultValues: { rejectionReason: '' },
  })

  const { mutate, isPending } = useActionMutation({
    action: (data: RejectReportFormInput) => rejectBugReport(report.id, data),
    successMessage: 'Report rejected.',
    setError,
    onSuccess: onDone,
  })

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <Field data-invalid={!!errors.rejectionReason}>
          <FieldLabel htmlFor="report-reason">Reason for rejection</FieldLabel>
          <Textarea
            id="report-reason"
            placeholder="Tell the reporter why, e.g. not reproducible."
            autoFocus
            aria-invalid={!!errors.rejectionReason}
            disabled={isPending}
            {...register('rejectionReason')}
          />
          <FieldError errors={[errors.rejectionReason]} />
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

type Mode = 'review' | 'accept' | 'duplicate' | 'reject'

type ReviewPanelProps = {
  report: ReportRow
  bugs: BugRow[]
  projectOptions: ProjectOption[]
  onDone: () => void
}

// montado a cada abertura, então começa sempre no resumo do report
const ReviewPanel = ({
  report,
  bugs,
  projectOptions,
  onDone,
}: ReviewPanelProps) => {
  const [mode, setMode] = useState<Mode>('review')
  const onBack = () => setMode('review')
  const { release, variant } = report
  const projectId = release.project.id

  if (mode === 'accept') {
    // o bug nasce no project da release reportada, encontrado nela
    return (
      <BugForm
        projectOptions={projectOptions.filter(({ id }) => id === projectId)}
        source={{
          initial: {
            projectId,
            title: report.title,
            description: report.description,
            foundInId: release.id,
          },
          action: (data) => acceptBugReport(report.id, data),
          submitLabel: 'Accept and add bug',
          successMessage: 'Report accepted. Bug added.',
        }}
        onBack={onBack}
        onDone={onDone}
      />
    )
  }

  if (mode === 'duplicate') {
    return (
      <DuplicateForm
        report={report}
        bugs={bugs.filter((bug) => bug.projectId === projectId)}
        onBack={onBack}
        onDone={onDone}
      />
    )
  }

  if (mode === 'reject') {
    return <RejectForm report={report} onBack={onBack} onDone={onDone} />
  }

  const releaseHref = `/projects/${release.project.slug}/${encodeURIComponent(release.versionTag)}`

  return (
    <>
      <DialogBody className="flex flex-col gap-6">
        <DetailList
          details={[
            { label: 'Project', value: release.project.name },
            {
              label: 'Release',
              value: (
                <Link
                  href={releaseHref}
                  className="font-mono underline underline-offset-3"
                >
                  {release.versionTag}
                </Link>
              ),
            },
            {
              label: 'Variant',
              value: variant && (
                <span className="font-mono">
                  {variant.model}
                  {variant.region && ` (${variant.region})`}
                </span>
              ),
            },
            { label: 'Title', value: report.title },
          ]}
        />
        <Separator />
        {report.description ? (
          <MarkdownContent>{report.description}</MarkdownContent>
        ) : (
          <p className="text-muted-foreground text-sm">No description.</p>
        )}
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" onClick={() => setMode('reject')}>
          Reject
        </Button>
        <Button variant="outline" onClick={() => setMode('duplicate')}>
          Duplicate
        </Button>
        <Button onClick={() => setMode('accept')}>Accept</Button>
      </DialogFooter>
    </>
  )
}

type ReportReviewDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  report?: ReportRow
  bugs: BugRow[]
  projectOptions: ProjectOption[]
}

const ReportReviewDialog = ({
  open,
  onOpenChange,
  report,
  bugs,
  projectOptions,
}: ReportReviewDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Review bug report</DialogTitle>
          <DialogDescription>
            Reported by {submitterLabel(report?.reporter ?? null)}.
          </DialogDescription>
        </DialogHeader>
        {report && (
          <ReviewPanel
            key={report.id}
            report={report}
            bugs={bugs}
            projectOptions={projectOptions}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

export { ReportReviewDialog }
