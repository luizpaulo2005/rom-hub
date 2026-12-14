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
import { slugify } from '@/lib/slug'
import { type RomFormInput, romFormSchema } from '@/lib/validation/roms'

import { saveRom } from '../_actions/roms'
import type { RomRow } from '../_lib/queries'
import { reviewHint, savedMessage } from '../_lib/review-hint'
import { submitAction } from '../_lib/submit-action'

type RomFormProps = { rom?: RomRow; canReview: boolean; onDone: () => void }

const RomForm = ({ rom, canReview, onDone }: RomFormProps) => {
  const {
    formState: { errors, isSubmitting, dirtyFields },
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

  const handleSave = async (data: RomFormInput) => {
    const saved = await submitAction(
      () => saveRom(data, rom?.id),
      setError,
      savedMessage('ROM', canReview, !!rom),
    )

    if (saved) onDone()
  }

  return (
    <form className="contents" onSubmit={handleSubmit(handleSave)}>
      <DialogBody>
        <FieldGroup>
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="rom-name">Name</FieldLabel>
            <Input
              id="rom-name"
              placeholder="LineageOS"
              autoFocus
              aria-invalid={!!errors.name}
              disabled={isSubmitting}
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
              disabled={isSubmitting}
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
              disabled={isSubmitting}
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
              disabled={isSubmitting}
              {...register('sourceRepo')}
            />
            <FieldError errors={[errors.sourceRepo]} />
          </Field>
        </FieldGroup>
      </DialogBody>
      <DialogFooter>
        <DialogClose
          render={<Button variant="outline" disabled={isSubmitting} />}
        >
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {rom ? 'Save changes' : 'Submit'}
        </Button>
      </DialogFooter>
    </form>
  )
}

type RomDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  rom?: RomRow
  canReview: boolean
}

const RomDialog = ({ open, onOpenChange, rom, canReview }: RomDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{rom ? 'Edit ROM' : 'New ROM'}</DialogTitle>
          <DialogDescription>{reviewHint(canReview, !!rom)}</DialogDescription>
        </DialogHeader>
        <RomForm
          rom={rom}
          canReview={canReview}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

export { RomDialog }
