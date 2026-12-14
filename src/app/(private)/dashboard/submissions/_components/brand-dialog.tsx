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
import { type BrandFormInput, brandFormSchema } from '@/lib/validation/brands'

import { saveBrand } from '../_actions/brands'
import type { BrandRow } from '../_lib/queries'
import { reviewHint, savedMessage } from '../_lib/review-hint'
import { submitAction } from '../_lib/submit-action'

type BrandFormProps = {
  brand?: BrandRow
  canReview: boolean
  onDone: () => void
}

const BrandForm = ({ brand, canReview, onDone }: BrandFormProps) => {
  const {
    formState: { errors, isSubmitting, dirtyFields },
    handleSubmit,
    register,
    setError,
    setValue,
  } = useForm<BrandFormInput>({
    resolver: zodResolver(brandFormSchema, undefined, { raw: true }),
    defaultValues: { name: brand?.name ?? '', slug: brand?.slug ?? '' },
  })

  // na criação, o slug acompanha o nome até ser editado à mão
  const nameField = register('name', {
    onChange: (event) => {
      if (!brand && !dirtyFields.slug) {
        setValue('slug', slugify(event.target.value))
      }
    },
  })

  const handleSave = async (data: BrandFormInput) => {
    const saved = await submitAction(
      () => saveBrand(data, brand?.id),
      setError,
      savedMessage('Brand', canReview, !!brand),
    )

    if (saved) onDone()
  }

  return (
    <form className="contents" onSubmit={handleSubmit(handleSave)}>
      <DialogBody>
        <FieldGroup>
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="brand-name">Name</FieldLabel>
            <Input
              id="brand-name"
              placeholder="Xiaomi"
              autoFocus
              aria-invalid={!!errors.name}
              disabled={isSubmitting}
              {...nameField}
            />
            <FieldError errors={[errors.name]} />
          </Field>
          <Field data-invalid={!!errors.slug}>
            <FieldLabel htmlFor="brand-slug">Slug</FieldLabel>
            <Input
              id="brand-slug"
              placeholder="xiaomi"
              className="font-mono"
              aria-invalid={!!errors.slug}
              disabled={isSubmitting}
              {...register('slug')}
            />
            <FieldDescription>Used in the brand URL.</FieldDescription>
            <FieldError errors={[errors.slug]} />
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
          {brand ? 'Save changes' : 'Submit'}
        </Button>
      </DialogFooter>
    </form>
  )
}

type BrandDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  brand?: BrandRow
  canReview: boolean
}

const BrandDialog = ({
  open,
  onOpenChange,
  brand,
  canReview,
}: BrandDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{brand ? 'Edit brand' : 'New brand'}</DialogTitle>
          <DialogDescription>
            {reviewHint(canReview, !!brand)}
          </DialogDescription>
        </DialogHeader>
        <BrandForm
          brand={brand}
          canReview={canReview}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

export { BrandDialog }
