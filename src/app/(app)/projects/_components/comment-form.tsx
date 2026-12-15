'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { useActionMutation } from '@/hooks/use-action-mutation'
import type { ActionResult } from '@/lib/action-result'
import {
  type CommentFormInput,
  commentFormSchema,
} from '@/lib/validation/comments'

type CommentFormProps = {
  action: (input: CommentFormInput) => Promise<ActionResult>
  submitLabel: string
  successMessage: string
  placeholder: string
  defaultValue?: string
  autoFocus?: boolean
  onDone?: () => void
  onCancel?: () => void
}

// comentário novo, resposta ou edição; Ctrl/Cmd+Enter envia
const CommentForm = ({
  action,
  submitLabel,
  successMessage,
  placeholder,
  defaultValue = '',
  autoFocus,
  onDone,
  onCancel,
}: CommentFormProps) => {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setError,
  } = useForm<CommentFormInput>({
    resolver: zodResolver(commentFormSchema, undefined, { raw: true }),
    defaultValues: { body: defaultValue },
  })

  const { mutate, isPending } = useActionMutation({
    action,
    successMessage,
    setError,
    onSuccess: () => {
      reset()
      onDone?.()
    },
  })

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={handleSubmit((data) => mutate(data))}
    >
      <Field data-invalid={!!errors.body}>
        <Textarea
          rows={3}
          aria-label={placeholder}
          placeholder={placeholder}
          autoFocus={autoFocus}
          aria-invalid={!!errors.body}
          disabled={isPending}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
              event.currentTarget.form?.requestSubmit()
            }
          }}
          {...register('body')}
        />
        <FieldError errors={[errors.body]} />
      </Field>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-muted-foreground text-xs">
          Markdown supported.
        </span>
        <div className="flex gap-2">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={onCancel}
            >
              Cancel
            </Button>
          )}
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending && <Loader2 className="animate-spin" />}
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  )
}

export { CommentForm }
