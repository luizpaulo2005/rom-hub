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
import { type BrandFormInput, brandFormSchema } from '@/lib/validation/brands'

import type { BrandItem, CatalogSave } from './types'

type BrandFormProps = {
  brand?: BrandItem
  save: CatalogSave<BrandFormInput>
  successMessage: string
  onDone: () => void
}

const BrandForm = ({ brand, save, successMessage, onDone }: BrandFormProps) => {
  const {
    formState: { errors, dirtyFields },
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

  const { mutate, isPending } = useActionMutation({
    action: (data: BrandFormInput) => save(data, brand?.id),
    successMessage,
    setError,
    onSuccess: onDone,
  })

  return (
    <form className="contents" onSubmit={handleSubmit((data) => mutate(data))}>
      <DialogBody>
        <FieldGroup>
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="brand-name">Name</FieldLabel>
            <Input
              id="brand-name"
              placeholder="Xiaomi"
              autoFocus
              aria-invalid={!!errors.name}
              disabled={isPending}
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
              disabled={isPending}
              {...register('slug')}
            />
            <FieldDescription>Used in the brand URL.</FieldDescription>
            <FieldError errors={[errors.slug]} />
          </Field>
        </FieldGroup>
      </DialogBody>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" disabled={isPending} />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          {brand ? 'Save changes' : 'Submit'}
        </Button>
      </DialogFooter>
    </form>
  )
}

type BrandDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  brand?: BrandItem
  save: CatalogSave<BrandFormInput>
  description: string
  successMessage: string
}

const BrandDialog = ({
  open,
  onOpenChange,
  brand,
  save,
  description,
  successMessage,
}: BrandDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{brand ? 'Edit brand' : 'New brand'}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <BrandForm
          brand={brand}
          save={save}
          successMessage={successMessage}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

export { BrandDialog }
