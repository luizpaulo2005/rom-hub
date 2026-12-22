'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'

import { saveProject } from '@/actions/projects'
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
import {
  projectDistributions,
  projectStatuses,
  projectVisibilities,
} from '@/db/schema'
import { useActionMutation } from '@/hooks/use-action-mutation'
import {
  projectDistributionLabels,
  projectStatusLabels,
  visibilityLabels,
} from '@/lib/labels'
import { slugify } from '@/lib/slug'
import {
  type ProjectFormInput,
  projectFormSchema,
} from '@/lib/validation/projects'

import type { DeviceOption, ProjectRow, RomOption } from '../_lib/queries'
import { ReposEditor } from './repos-editor'

const statusItems = projectStatuses.map((value) => ({
  value,
  label: projectStatusLabels[value],
}))

const distributionItems = projectDistributions.map((value) => ({
  value,
  label: projectDistributionLabels[value],
}))

const visibilityItems = projectVisibilities.map((value) => ({
  value,
  label: visibilityLabels[value],
}))

// device ou ROM que saiu das opções começa vazio para ser escolhido de novo
const toFormValues = (
  project: ProjectRow | undefined,
  deviceOptions: DeviceOption[],
  romOptions: RomOption[],
): ProjectFormInput => ({
  deviceId: deviceOptions.some(({ id }) => id === project?.deviceId)
    ? (project?.deviceId ?? '')
    : '',
  romId: romOptions.some(({ id }) => id === project?.romId)
    ? (project?.romId ?? '')
    : '',
  name: project?.name ?? '',
  slug: project?.slug ?? '',
  repos: project?.repos ?? [],
  visibility: project?.visibility ?? 'private',
  status: project?.status ?? 'active',
  distribution: project?.distribution ?? 'unofficial',
})

type ProjectFormProps = {
  project?: ProjectRow
  deviceOptions: DeviceOption[]
  romOptions: RomOption[]
  onDone: () => void
}

const ProjectForm = ({
  project,
  deviceOptions,
  romOptions,
  onDone,
}: ProjectFormProps) => {
  const {
    control,
    formState: { errors, dirtyFields },
    handleSubmit,
    register,
    setError,
    setValue,
  } = useForm<ProjectFormInput>({
    resolver: zodResolver(projectFormSchema, undefined, { raw: true }),
    defaultValues: toFormValues(project, deviceOptions, romOptions),
  })

  // na criação, o slug acompanha o nome até ser editado à mão
  const nameField = register('name', {
    onChange: (event) => {
      if (!project && !dirtyFields.slug) {
        setValue('slug', slugify(event.target.value))
      }
    },
  })

  // as variantes das releases são do device: com release, ele fica travado
  const deviceLocked = !!project?.releases.length

  const deviceItems = deviceOptions.map(({ id, marketName, codename }) => ({
    value: id,
    label: `${marketName} (${codename})`,
  }))

  const romItems = romOptions.map(({ id, name }) => ({
    value: id,
    label: name,
  }))

  const { mutate, isPending } = useActionMutation({
    action: (data: ProjectFormInput) => saveProject(data, project?.id),
    successMessage: project ? 'Project updated.' : 'Project created.',
    setError,
    onSuccess: onDone,
  })

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody className="flex flex-col gap-6">
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="project-name">Name</FieldLabel>
            <Input
              id="project-name"
              placeholder="LineageOS for Redmi Note 10 Pro"
              autoFocus
              aria-invalid={!!errors.name}
              disabled={isPending}
              {...nameField}
            />
            <FieldError errors={[errors.name]} />
          </Field>
          <Field data-invalid={!!errors.slug}>
            <FieldLabel htmlFor="project-slug">Slug</FieldLabel>
            <Input
              id="project-slug"
              placeholder="lineageos-sweet"
              className="font-mono"
              aria-invalid={!!errors.slug}
              disabled={isPending}
              {...register('slug')}
            />
            <FieldDescription>Used in the project URL.</FieldDescription>
            <FieldError errors={[errors.slug]} />
          </Field>
          <Field data-invalid={!!errors.deviceId}>
            <FieldLabel htmlFor="project-device">Device</FieldLabel>
            <Controller
              control={control}
              name="deviceId"
              render={({ field }) => (
                <Select
                  items={deviceItems}
                  value={field.value || null}
                  onValueChange={(value) => field.onChange(value ?? '')}
                  disabled={isPending || deviceLocked}
                >
                  <SelectTrigger
                    id="project-device"
                    ref={field.ref}
                    className="w-full"
                    aria-invalid={!!errors.deviceId}
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="Select a device" />
                  </SelectTrigger>
                  <SelectContent>
                    {deviceOptions.map(({ id, marketName, codename }) => (
                      <SelectItem key={id} value={id}>
                        {marketName}
                        <span className="text-muted-foreground font-mono">
                          {codename}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldDescription>
              {deviceLocked
                ? 'Locked: this project already has releases.'
                : 'Only approved devices.'}
            </FieldDescription>
            <FieldError errors={[errors.deviceId]} />
          </Field>
          <Field data-invalid={!!errors.romId}>
            <FieldLabel htmlFor="project-rom">ROM</FieldLabel>
            <Controller
              control={control}
              name="romId"
              render={({ field }) => (
                <Select
                  items={romItems}
                  value={field.value || null}
                  onValueChange={(value) => field.onChange(value ?? '')}
                  disabled={isPending}
                >
                  <SelectTrigger
                    id="project-rom"
                    ref={field.ref}
                    className="w-full"
                    aria-invalid={!!errors.romId}
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="Select a ROM" />
                  </SelectTrigger>
                  <SelectContent>
                    {romItems.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldDescription>Only approved ROMs.</FieldDescription>
            <FieldError errors={[errors.romId]} />
          </Field>
          <Field data-invalid={!!errors.distribution} className="sm:col-span-2">
            <FieldLabel htmlFor="project-distribution">Distribution</FieldLabel>
            <Controller
              control={control}
              name="distribution"
              render={({ field }) => (
                <Select
                  items={distributionItems}
                  value={field.value}
                  onValueChange={(value) => value && field.onChange(value)}
                  disabled={isPending}
                >
                  <SelectTrigger
                    id="project-distribution"
                    ref={field.ref}
                    className="w-full"
                    onBlur={field.onBlur}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {distributionItems.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldDescription>
              Choose Official only if the ROM team recognizes this build.
            </FieldDescription>
            <FieldError errors={[errors.distribution]} />
          </Field>
          <Field data-invalid={!!errors.status}>
            <FieldLabel htmlFor="project-status">Status</FieldLabel>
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
                    id="project-status"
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
            <FieldError errors={[errors.status]} />
          </Field>
          <Field data-invalid={!!errors.visibility}>
            <FieldLabel htmlFor="project-visibility">Visibility</FieldLabel>
            <Controller
              control={control}
              name="visibility"
              render={({ field }) => (
                <Select
                  items={visibilityItems}
                  value={field.value}
                  onValueChange={(value) => value && field.onChange(value)}
                  disabled={isPending}
                >
                  <SelectTrigger
                    id="project-visibility"
                    ref={field.ref}
                    className="w-full"
                    onBlur={field.onBlur}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {visibilityItems.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldDescription>
              Private projects are only visible to you.
            </FieldDescription>
            <FieldError errors={[errors.visibility]} />
          </Field>
        </FieldGroup>
        <Separator />
        <ReposEditor
          control={control}
          register={register}
          errors={errors.repos}
          disabled={isPending}
        />
      </DialogBody>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isPending} />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          {project ? 'Save changes' : 'Create project'}
        </Button>
      </DialogFooter>
    </form>
  )
}

type ProjectDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  project?: ProjectRow
  deviceOptions: DeviceOption[]
  romOptions: RomOption[]
}

const ProjectDialog = ({
  open,
  onOpenChange,
  project,
  deviceOptions,
  romOptions,
}: ProjectDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{project ? 'Edit project' : 'New project'}</DialogTitle>
          <DialogDescription>
            A ROM build for one device. Releases are added in My releases.
          </DialogDescription>
        </DialogHeader>
        <ProjectForm
          project={project}
          deviceOptions={deviceOptions}
          romOptions={romOptions}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

export { ProjectDialog }
