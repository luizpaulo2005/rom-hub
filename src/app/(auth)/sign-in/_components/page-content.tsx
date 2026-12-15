'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { authClient } from '@/auth/client'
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

const signInSchema = z.object({
  identifier: z
    .string()
    .trim()
    .nonempty({ error: 'Username or email is required' }),
  password: z.string().nonempty({ error: 'Password is required' }),
})

type SignInFormData = z.infer<typeof signInSchema>

const PageContent = ({ allowRegistration }: { allowRegistration: boolean }) => {
  const { push, refresh } = useRouter()
  // o better-auth não liga sozinho um GitHub a uma conta de e-mail já existente
  const isAccountNotLinked =
    useSearchParams().get('error') === 'account_not_linked'
  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    register,
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
  })

  const handleSignIn = async ({ identifier, password }: SignInFormData) => {
    try {
      const { error } = identifier.includes('@')
        ? await authClient.signIn.email({ email: identifier, password })
        : await authClient.signIn.username({ username: identifier, password })

      if (error) {
        console.error('Sign-in error:', error)
        toast.error('Invalid credentials. Please try again.')
        return
      }

      push('/')
      refresh()
    } catch (error) {
      console.error('Sign-in error:', error)
      toast.error('Something went wrong. Please try again.')
    }
  }

  return (
    <form
      onSubmit={handleSubmit(handleSignIn)}
      className="bg-background w-full max-w-sm space-y-4 rounded-md p-4"
    >
      <p className="text-md font-semibold">Sign in to your account.</p>
      {isAccountNotLinked && (
        <p className="text-destructive text-sm">
          An account with this GitHub email already exists. Sign in with your
          password, then connect GitHub in your profile.
        </p>
      )}
      <FieldGroup>
        <Field data-invalid={!!errors.identifier}>
          <FieldLabel htmlFor="identifier">Username or email</FieldLabel>
          <Input
            id="identifier"
            autoComplete="username"
            placeholder="Enter your username or email"
            aria-invalid={!!errors.identifier}
            disabled={isSubmitting}
            {...register('identifier')}
          />
          <FieldError errors={[errors.identifier]} />
        </Field>
        <Field data-invalid={!!errors.password}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={!!errors.password}
            disabled={isSubmitting}
            {...register('password')}
          />
          <FieldError errors={[errors.password]} />
        </Field>
      </FieldGroup>
      <div className="flex items-center gap-2">
        {allowRegistration && (
          <Link
            href="/sign-up"
            className={buttonVariants({
              variant: 'secondary',
              className: 'flex-1',
            })}
          >
            Sign up
          </Link>
        )}
        <Button type="submit" className="flex-1" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          Sign in
        </Button>
      </div>
      <GithubButton disabled={isSubmitting} />
      <PrivacyNote />
    </form>
  )
}

export { PageContent }
