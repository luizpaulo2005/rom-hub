'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Pencil } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { authClient } from '@/auth/client'
import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const nameSchema = z.object({
  name: z
    .string()
    .trim()
    .nonempty({ error: 'Name is required' })
    .max(100, { error: 'Name must have at most 100 characters' }),
})

type NameFormData = z.infer<typeof nameSchema>

const ProfileName = ({ name }: { name: string }) => {
  const [isEditing, setIsEditing] = useState(false)
  const {
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    register,
    reset,
  } = useForm<NameFormData>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name },
  })

  const handleEdit = () => {
    reset({ name })
    setIsEditing(true)
  }

  const handleCancel = () => {
    reset({ name })
    setIsEditing(false)
  }

  const handleSave = async (data: NameFormData) => {
    try {
      const { error } = await authClient.updateUser({ name: data.name })

      if (error) {
        console.error('Update name error:', error)
        toast.error('Could not save your name. Please try again.')
        return
      }

      setIsEditing(false)
      toast.success('Name updated.')
    } catch (error) {
      console.error('Update name error:', error)
      toast.error('Something went wrong. Please try again.')
    }
  }

  if (!isEditing) {
    return (
      <div className="flex min-w-0 items-center justify-between gap-2">
        <span className="truncate">{name}</span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Edit name"
          onClick={handleEdit}
        >
          <Pencil />
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(handleSave)}>
      <Field data-invalid={!!errors.name}>
        <Input
          aria-label="Name"
          autoComplete="name"
          autoFocus
          aria-invalid={!!errors.name}
          disabled={isSubmitting}
          {...register('name')}
        />
        <FieldError errors={[errors.name]} />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isSubmitting}
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={!isDirty || isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" />}
            Save
          </Button>
        </div>
      </Field>
    </form>
  )
}

export { ProfileName }
