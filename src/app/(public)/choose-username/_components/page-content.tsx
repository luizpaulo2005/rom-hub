'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { authClient } from '@/auth/client'
import { usernamePattern } from '@/auth/username'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const chooseUsernameSchema = z.object({
  username: z.string().trim().regex(usernamePattern, {
    error: '3 to 30 characters: letters, numbers, _ and .',
  }),
})

type ChooseUsernameFormData = z.infer<typeof chooseUsernameSchema>

const PageContent = () => {
  const { push, refresh } = useRouter()
  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    register,
  } = useForm<ChooseUsernameFormData>({
    resolver: zodResolver(chooseUsernameSchema),
  })

  const handleChoose = async ({ username }: ChooseUsernameFormData) => {
    try {
      const { error } = await authClient.updateUser({ username })

      if (error) {
        console.error('Choose username error:', error)
        toast.error(error.message ?? 'Could not save your username.')
        return
      }

      push('/')
      refresh()
    } catch (error) {
      console.error('Choose username error:', error)
      toast.error('Something went wrong. Please try again.')
    }
  }

  return (
    <form
      onSubmit={handleSubmit(handleChoose)}
      className="bg-background w-full max-w-sm space-y-4 rounded-md p-4"
    >
      <p className="text-md font-semibold">Choose your username.</p>
      <Field data-invalid={!!errors.username}>
        <FieldLabel htmlFor="username">Username</FieldLabel>
        <Input
          id="username"
          autoComplete="username"
          placeholder="Choose a username"
          aria-invalid={!!errors.username}
          disabled={isSubmitting}
          {...register('username')}
        />
        <FieldDescription>
          Your GitHub login is invalid or already taken. This can&apos;t be
          changed later.
        </FieldDescription>
        <FieldError errors={[errors.username]} />
      </Field>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="animate-spin" />}
        Save
      </Button>
    </form>
  )
}

export { PageContent }
