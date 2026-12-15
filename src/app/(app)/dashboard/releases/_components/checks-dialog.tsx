'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'

import { saveReleaseChecks } from '@/actions/releases'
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
import { FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { checkStatuses } from '@/db/schema'
import { useActionMutation } from '@/hooks/use-action-mutation'
import { checkStatusLabels } from '@/lib/labels'
import {
  type ChecksFormInput,
  checksFormSchema,
} from '@/lib/validation/releases'

import type { ReleaseRow } from '../_lib/queries'

const statusItems = checkStatuses.map((value) => ({
  value,
  label: checkStatusLabels[value],
}))

type ChecksFormProps = {
  release: ReleaseRow
  onDone: () => void
}

const ChecksForm = ({ release, onDone }: ChecksFormProps) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<ChecksFormInput>({
    resolver: zodResolver(checksFormSchema, undefined, { raw: true }),
    defaultValues: {
      checks: release.checks.map(({ item, status, notes }) => ({
        item,
        status,
        notes: notes ?? '',
      })),
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'checks' })

  const { mutate, isPending } = useActionMutation({
    action: (data: ChecksFormInput) => saveReleaseChecks(release.id, data),
    successMessage: 'Checks saved.',
    setError,
    onSuccess: onDone,
  })

  const checkErrors = errors.checks

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody className="flex flex-col gap-4">
        {fields.length > 0 ? (
          // no celular cada check ocupa duas linhas: item e status em cima,
          // notas e lixeira embaixo
          <div className="grid grid-cols-[2fr_1fr_auto] items-center gap-2 sm:grid-cols-[2fr_1fr_2fr_auto]">
            <span className="text-muted-foreground text-xs">Item</span>
            <span className="text-muted-foreground text-xs max-sm:col-span-2">
              Status
            </span>
            <span className="text-muted-foreground col-span-2 text-xs max-sm:hidden">
              Notes
            </span>
            {fields.map((field, index) => {
              const rowErrors = checkErrors?.[index]

              return (
                <div key={field.id} className="contents">
                  <Input
                    aria-label={`Item of check ${index + 1}`}
                    placeholder="Wi-Fi"
                    aria-invalid={!!rowErrors?.item}
                    disabled={isPending}
                    {...register(`checks.${index}.item`)}
                  />
                  <Controller
                    control={control}
                    name={`checks.${index}.status`}
                    render={({ field: statusField }) => (
                      <Select
                        items={statusItems}
                        value={statusField.value}
                        onValueChange={(value) =>
                          value && statusField.onChange(value)}
                        disabled={isPending}
                      >
                        <SelectTrigger
                          ref={statusField.ref}
                          className="w-full"
                          aria-label={`Status of check ${index + 1}`}
                          onBlur={statusField.onBlur}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {statusItems.map(({ value, label }) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <Input
                    aria-label={`Notes of check ${index + 1}`}
                    placeholder="Only 2.4 GHz"
                    className="max-sm:col-span-2"
                    aria-invalid={!!rowErrors?.notes}
                    disabled={isPending}
                    {...register(`checks.${index}.notes`)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove check ${index + 1}`}
                    className="max-sm:mb-2"
                    disabled={isPending}
                    onClick={() => remove(index)}
                  >
                    <Trash2 />
                  </Button>
                  {rowErrors && (
                    <FieldError
                      className="col-span-full"
                      errors={[rowErrors.item, rowErrors.notes]}
                    />
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">
            No checks yet. Add what was tested in this build.
          </p>
        )}
        <FieldError errors={[checkErrors?.root, checkErrors]} />
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => append({ item: '', status: 'untested', notes: '' })}
          >
            <Plus />
            Add check
          </Button>
        </div>
      </DialogBody>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isPending} />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          Save checks
        </Button>
      </DialogFooter>
    </form>
  )
}

type ChecksDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  release?: ReleaseRow
}

const ChecksDialog = ({ open, onOpenChange, release }: ChecksDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            Checks
            {release && (
              <span className="text-muted-foreground font-mono font-normal">
                {' '}
                {release.versionTag}
              </span>
            )}
          </DialogTitle>
          <DialogDescription>
            What works in this build. New releases start with these items, all
            untested.
          </DialogDescription>
        </DialogHeader>
        {release && (
          <ChecksForm release={release} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  )
}

export { ChecksDialog }
