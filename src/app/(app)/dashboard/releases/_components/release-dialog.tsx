'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Controller, useForm, useWatch } from 'react-hook-form'

import { saveRelease } from '@/actions/releases'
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
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { releaseChannels, releaseStatuses } from '@/db/schema'
import { useActionMutation } from '@/hooks/use-action-mutation'
import { channelLabels, releaseStatusLabels } from '@/lib/labels'
import {
  type ReleaseFormInput,
  releaseFormSchema,
} from '@/lib/validation/releases'

import type { ProjectOption, ReleaseRow } from '../_lib/queries'
import { FilesEditor } from './files-editor'
import { VariantsPicker } from './variants-picker'

const channelItems = releaseChannels.map((value) => ({
  value,
  label: channelLabels[value],
}))

const statusItems = releaseStatuses.map((value) => ({
  value,
  label: releaseStatusLabels[value],
}))

// o banco guarda null, os inputs trabalham com ''. Com um único project, ele
// já vem escolhido
const toFormValues = (
  release: ReleaseRow | undefined,
  projectOptions: ProjectOption[],
): ReleaseFormInput => ({
  projectId:
    release?.projectId ??
    (projectOptions.length === 1 ? projectOptions[0].id : ''),
  versionTag: release?.versionTag ?? '',
  androidVersion: release?.androidVersion ?? '',
  securityPatch: release?.securityPatch ?? '',
  buildDate: release?.buildDate ?? '',
  channel: release?.channel ?? 'stable',
  status: release?.status ?? 'draft',
  changelog: release?.changelog ?? '',
  variantIds: release?.variants.map(({ id }) => id) ?? [],
  files:
    release?.files.map((file) => ({
      name: file.name,
      url: file.url,
      mirrorUrl: file.mirrorUrl ?? '',
      sha256: file.sha256 ?? '',
      size: file.size?.toString() ?? '',
    })) ?? [],
})

type ReleaseFormProps = {
  release?: ReleaseRow
  projectOptions: ProjectOption[]
  onDone: () => void
}

const ReleaseForm = ({ release, projectOptions, onDone }: ReleaseFormProps) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    setError,
    setValue,
  } = useForm<ReleaseFormInput>({
    resolver: zodResolver(releaseFormSchema, undefined, { raw: true }),
    defaultValues: toFormValues(release, projectOptions),
  })

  const projectId = useWatch({ control, name: 'projectId' })
  const project = projectOptions.find(({ id }) => id === projectId)

  const projectItems = projectOptions.map(({ id, name }) => ({
    value: id,
    label: name,
  }))

  const { mutate, isPending } = useActionMutation({
    action: (data: ReleaseFormInput) => saveRelease(data, release?.id),
    successMessage: release ? 'Release updated.' : 'Release created.',
    setError,
    onSuccess: onDone,
  })

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody className="flex flex-col gap-6">
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors.projectId} className="sm:col-span-2">
            <FieldLabel htmlFor="release-project">Project</FieldLabel>
            <Controller
              control={control}
              name="projectId"
              render={({ field }) => (
                <Select
                  items={projectItems}
                  value={field.value || null}
                  onValueChange={(value) => {
                    field.onChange(value ?? '')
                    // as variantes são do device do project anterior
                    setValue('variantIds', [])
                  }}
                  // a release não muda de project depois de criada
                  disabled={isPending || !!release}
                >
                  <SelectTrigger
                    id="release-project"
                    ref={field.ref}
                    className="w-full"
                    aria-invalid={!!errors.projectId}
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projectOptions.map(({ id, name, device }) => (
                      <SelectItem key={id} value={id}>
                        {name}
                        <span className="text-muted-foreground font-mono">
                          {device.codename}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {release && (
              <FieldDescription>
                A release stays in the project where it was created.
              </FieldDescription>
            )}
            <FieldError errors={[errors.projectId]} />
          </Field>
          <Field data-invalid={!!errors.versionTag}>
            <FieldLabel htmlFor="release-version-tag">Version tag</FieldLabel>
            <Input
              id="release-version-tag"
              placeholder="21.0-20261214"
              className="font-mono"
              autoFocus
              aria-invalid={!!errors.versionTag}
              disabled={isPending}
              {...register('versionTag')}
            />
            <FieldDescription>Unique within the project.</FieldDescription>
            <FieldError errors={[errors.versionTag]} />
          </Field>
          <Field data-invalid={!!errors.androidVersion}>
            <FieldLabel htmlFor="release-android">Android version</FieldLabel>
            <Input
              id="release-android"
              placeholder="14"
              aria-invalid={!!errors.androidVersion}
              disabled={isPending}
              {...register('androidVersion')}
            />
            <FieldError errors={[errors.androidVersion]} />
          </Field>
          <Field data-invalid={!!errors.buildDate}>
            <FieldLabel htmlFor="release-build-date">Build date</FieldLabel>
            <Input
              id="release-build-date"
              type="date"
              aria-invalid={!!errors.buildDate}
              disabled={isPending}
              {...register('buildDate')}
            />
            <FieldError errors={[errors.buildDate]} />
          </Field>
          <Field data-invalid={!!errors.securityPatch}>
            <FieldLabel htmlFor="release-security-patch">
              Security patch
            </FieldLabel>
            <Input
              id="release-security-patch"
              type="date"
              aria-invalid={!!errors.securityPatch}
              disabled={isPending}
              {...register('securityPatch')}
            />
            <FieldError errors={[errors.securityPatch]} />
          </Field>
          <Field data-invalid={!!errors.channel}>
            <FieldLabel htmlFor="release-channel">Channel</FieldLabel>
            <Controller
              control={control}
              name="channel"
              render={({ field }) => (
                <Select
                  items={channelItems}
                  value={field.value}
                  onValueChange={(value) => value && field.onChange(value)}
                  disabled={isPending}
                >
                  <SelectTrigger
                    id="release-channel"
                    ref={field.ref}
                    className="w-full"
                    onBlur={field.onBlur}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {channelItems.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[errors.channel]} />
          </Field>
          <Field data-invalid={!!errors.status}>
            <FieldLabel htmlFor="release-status">Status</FieldLabel>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Select
                  items={statusItems}
                  value={field.value}
                  onValueChange={(value) => value && field.onChange(value)}
                  disabled={isPending}
                >
                  <SelectTrigger
                    id="release-status"
                    ref={field.ref}
                    className="w-full"
                    onBlur={field.onBlur}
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
            <FieldDescription>Drafts are only visible to you.</FieldDescription>
            <FieldError errors={[errors.status]} />
          </Field>
          <Field data-invalid={!!errors.changelog} className="sm:col-span-2">
            <FieldLabel htmlFor="release-changelog">Changelog</FieldLabel>
            <Textarea
              id="release-changelog"
              rows={8}
              placeholder={
                '- Fixed Bluetooth audio\n- Merged December security patch'
              }
              aria-invalid={!!errors.changelog}
              disabled={isPending}
              {...register('changelog')}
            />
            <FieldDescription>Markdown is supported.</FieldDescription>
            <FieldError errors={[errors.changelog]} />
          </Field>
        </FieldGroup>
        <Separator />
        <Controller
          control={control}
          name="variantIds"
          render={({ field }) => (
            <VariantsPicker
              variants={project?.device.variants}
              value={field.value}
              onChange={field.onChange}
              error={errors.variantIds}
              disabled={isPending}
            />
          )}
        />
        <Separator />
        <FilesEditor
          control={control}
          register={register}
          errors={errors.files}
          disabled={isPending}
        />
      </DialogBody>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isPending} />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          {release ? 'Save changes' : 'Create release'}
        </Button>
      </DialogFooter>
    </form>
  )
}

type ReleaseDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  release?: ReleaseRow
  projectOptions: ProjectOption[]
}

const ReleaseDialog = ({
  open,
  onOpenChange,
  release,
  projectOptions,
}: ReleaseDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{release ? 'Edit release' : 'New release'}</DialogTitle>
          <DialogDescription>
            A build of one of your projects, with its changelog and files.
          </DialogDescription>
        </DialogHeader>
        <ReleaseForm
          release={release}
          projectOptions={projectOptions}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

export { ReleaseDialog }
