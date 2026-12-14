'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'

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
import { useActionMutation } from '@/hooks/use-action-mutation'
import { slugify } from '@/lib/slug'
import { type RomFormInput, romFormSchema } from '@/lib/validation/roms'

import type { CatalogSave, RomItem } from './types'

type RomFormProps = {
  rom?: RomItem
  save: CatalogSave<RomFormInput>
  successMessage: string
  onDone: () => void
}

const RomForm = ({ rom, save, successMessage, onDone }: RomFormProps) => {
  const {
    formState: { errors, dirtyFields },
    handleSubmit,
    register,
    setError,
    setValue,
  } = useForm<RomFormInput>({
    resolver: zodResolver(romFormSchema, undefined, { raw: true }),
    defaultValues: {
      name: rom?.name ?? '',
      slug: rom?.slug ?? '',
      website: rom?.website ?? '',
      sourceRepo: rom?.sourceRepo ?? '',
    },
  })

  // na criação, o slug acompanha o nome até ser editado à mão
  const nameField = register('name', {
    onChange: (event) => {
      if (!rom && !dirtyFields.slug) {
        setValue('slug', slugify(event.target.value))
      }
    },
  })

  const { mutate, isPending } = useActionMutation({
    action: (data: RomFormInput) => save(data, rom?.id),
    successMessage,
    setError,
    onSuccess: onDone,
  })

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <FieldGroup>
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="rom-name">Name</FieldLabel>
            <Input
              id="rom-name"
              placeholder="LineageOS"
              autoFocus
              aria-invalid={!!errors.name}
              disabled={isPending}
              {...nameField}
            />
            <FieldError errors={[errors.name]} />
          </Field>
          <Field data-invalid={!!errors.slug}>
            <FieldLabel htmlFor="rom-slug">Slug</FieldLabel>
            <Input
              id="rom-slug"
              placeholder="lineageos"
              className="font-mono"
              aria-invalid={!!errors.slug}
              disabled={isPending}
              {...register('slug')}
            />
            <FieldDescription>Used in the ROM URL.</FieldDescription>
            <FieldError errors={[errors.slug]} />
          </Field>
          <Field data-invalid={!!errors.website}>
            <FieldLabel htmlFor="rom-website">Website</FieldLabel>
            <Input
              id="rom-website"
              type="url"
              placeholder="https://lineageos.org"
              aria-invalid={!!errors.website}
              disabled={isPending}
              {...register('website')}
            />
            <FieldError errors={[errors.website]} />
          </Field>
          <Field data-invalid={!!errors.sourceRepo}>
            <FieldLabel htmlFor="rom-source">Source repository</FieldLabel>
            <Input
              id="rom-source"
              type="url"
              placeholder="https://github.com/LineageOS"
              aria-invalid={!!errors.sourceRepo}
              disabled={isPending}
              {...register('sourceRepo')}
            />
            <FieldError errors={[errors.sourceRepo]} />
          </Field>
        </FieldGroup>
      </DialogBody>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isPending} />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          {rom ? 'Save changes' : 'Submit'}
        </Button>
      </DialogFooter>
    </form>
  )
}

type RomDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  rom?: RomItem
  save: CatalogSave<RomFormInput>
  description: string
  successMessage: string
}

const RomDialog = ({
  open,
  onOpenChange,
  rom,
  save,
  description,
  successMessage,
}: RomDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{rom ? 'Edit ROM' : 'New ROM'}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <RomForm
          rom={rom}
          save={save}
          successMessage={successMessage}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

export { RomDialog }
