'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { markBugFixed } from '@/actions/bugs'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { ReleaseStatus } from '@/db/schema'
import { useActionMutation } from '@/hooks/use-action-mutation'
import { releaseStatusLabels } from '@/lib/labels'
import {
  type MarkFixedFormInput,
  markFixedFormSchema,
} from '@/lib/validation/bugs'

type FixRelease = { id: string; versionTag: string; status: ReleaseStatus }

type MarkFixedFormProps = {
  bugId: string
  // releases depois do found in, as mais novas primeiro
  releases: FixRelease[]
  defaultReleaseId: string
  onDone: () => void
}

// montado a cada abertura, então começa sempre na release sugerida
const MarkFixedForm = ({
  bugId,
  releases,
  defaultReleaseId,
  onDone,
}: MarkFixedFormProps) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    setError,
  } = useForm<MarkFixedFormInput>({
    resolver: zodResolver(markFixedFormSchema, undefined, { raw: true }),
    defaultValues: { fixedInId: defaultReleaseId },
  })

  const { mutate, isPending } = useActionMutation({
    action: (data: MarkFixedFormInput) => markBugFixed(bugId, data),
    successMessage: 'Bug marked as fixed.',
    setError,
    onSuccess: onDone,
  })

  const releaseItems = releases.map(({ id, versionTag, status }) => ({
    value: id,
    label:
      status === 'draft'
        ? `${versionTag} (${releaseStatusLabels.draft})`
        : versionTag,
  }))

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <Field data-invalid={!!errors.fixedInId}>
          <FieldLabel htmlFor="mark-fixed-in">Fixed in</FieldLabel>
          <Controller
            control={control}
            name="fixedInId"
            render={({ field }) => (
              <Select
                items={releaseItems}
                value={field.value || null}
                onValueChange={(value) => field.onChange(value ?? '')}
                disabled={isPending || releases.length === 0}
              >
                <SelectTrigger
                  id="mark-fixed-in"
                  ref={field.ref}
                  className="w-full font-mono"
                  aria-invalid={!!errors.fixedInId}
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
          <FieldDescription>
            {releases.length === 0 ? (
              <>
                The fix must come in a later release than where the bug was
                found.{' '}
                <Link
                  href="/dashboard/releases"
                  className="text-foreground underline underline-offset-4"
                >
                  Create a newer release
                </Link>{' '}
                first.
              </>
            ) : (
              'A later release than where the bug was found. Draft releases show the fix once published.'
            )}
          </FieldDescription>
          <FieldError errors={[errors.fixedInId]} />
        </Field>
      </DialogBody>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isPending} />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isPending || releases.length === 0}>
          {isPending && <Loader2 className="animate-spin" />}
          Mark as fixed
        </Button>
      </DialogFooter>
    </form>
  )
}

type MarkFixedButtonProps = Omit<MarkFixedFormProps, 'onDone'> & {
  bugTitle: string
}

const MarkFixedButton = ({ bugTitle, ...formProps }: MarkFixedButtonProps) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" size="xs" onClick={() => setOpen(true)}>
        <CircleCheck />
        Mark as fixed
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Mark as fixed</DialogTitle>
            <DialogDescription>
              &ldquo;{bugTitle}&rdquo; stops showing as open from the selected
              release on.
            </DialogDescription>
          </DialogHeader>
          <MarkFixedForm {...formProps} onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  )
}

export { MarkFixedButton }
