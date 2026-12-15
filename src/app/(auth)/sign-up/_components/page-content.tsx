'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { authClient } from '@/auth/client'
import { usernamePattern } from '@/auth/username'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import { GithubButton } from '../../_components/github-button'
import { PrivacyNote } from '../../_components/privacy-note'

const signUpSchema = z.object({
  name: z.string().trim().nonempty({ error: 'Name is required' }),
  username: z.string().trim().regex(usernamePattern, {
    error: '3 to 30 characters: letters, numbers, _ and .',
  }),
  email: z.email({ error: 'Invalid email' }),
  password: z
    .string()
    .min(8, { error: 'Password must have at least 8 characters' }),
})

type SignUpFormData = z.infer<typeof signUpSchema>

const PageContent = () => {
  const { push, refresh } = useRouter()
  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    register,
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  })

  const handleSignUp = async ({
    name,
    username,
    email,
    password,
  }: SignUpFormData) => {
    try {
      const { error } = await authClient.signUp.email({
        name,
        username,
        email,
        password,
      })

      if (error) {
        console.error('Sign-up error:', error)
        toast.error(error.message ?? 'Could not create your account.')
        return
      }

      push('/')
      refresh()
    } catch (error) {
      console.error('Sign-up error:', error)
      toast.error('Something went wrong. Please try again.')
    }
  }

  return (
    <form
      onSubmit={handleSubmit(handleSignUp)}
      className="bg-background w-full max-w-sm space-y-4 rounded-md p-4"
    >
      <p className="text-md font-semibold">Create your account.</p>
      <FieldGroup>
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Enter your name"
            aria-invalid={!!errors.name}
            disabled={isSubmitting}
            {...register('name')}
          />
          <FieldError errors={[errors.name]} />
        </Field>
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
          <FieldError errors={[errors.username]} />
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            aria-invalid={!!errors.email}
            disabled={isSubmitting}
            {...register('email')}
          />
          <FieldError errors={[errors.email]} />
        </Field>
        <Field data-invalid={!!errors.password}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            aria-invalid={!!errors.password}
            disabled={isSubmitting}
            {...register('password')}
          />
          <FieldError errors={[errors.password]} />
        </Field>
      </FieldGroup>
      <div className="flex items-center gap-2">
        <Link
          href="/sign-in"
          className={buttonVariants({
            variant: 'secondary',
            className: 'flex-1',
          })}
        >
          Sign in
        </Link>
        <Button type="submit" className="flex-1" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          Sign up
        </Button>
      </div>
      <GithubButton disabled={isSubmitting} />
      <PrivacyNote />
    </form>
  )
}

export { PageContent }
