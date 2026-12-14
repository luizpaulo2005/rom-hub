import { useMutation } from '@tanstack/react-query'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { toast } from 'sonner'

import type { ActionResult } from '@/lib/action-result'

// resultado { ok: false } da server action vira erro da mutation
class ActionError extends Error {
  fieldErrors?: Record<string, string>

  constructor({
    error,
    fieldErrors,
  }: {
    error: string
    fieldErrors?: Record<string, string>
  }) {
    super(error)
    this.name = 'ActionError'
    this.fieldErrors = fieldErrors
  }
}

type ActionMutationOptions<TVariables, TFieldValues extends FieldValues> = {
  action: (variables: TVariables) => Promise<ActionResult>
  successMessage: string
  // form que recebe os erros por campo devolvidos pela action
  setError?: UseFormSetError<TFieldValues>
  onSuccess?: () => void
}

// useMutation em volta de uma server action: sucesso e erro geral vão para o
// toast, erros por campo para o setError do form
const useActionMutation = <
  TVariables,
  TFieldValues extends FieldValues = FieldValues,
>({
  action,
  successMessage,
  setError,
  onSuccess,
}: ActionMutationOptions<TVariables, TFieldValues>) =>
  useMutation({
    mutationFn: async (variables: TVariables) => {
      const result = await action(variables)

      if (!result.ok) throw new ActionError(result)
    },
    onSuccess: () => {
      toast.success(successMessage)
      onSuccess?.()
    },
    onError: (error) => {
      if (error instanceof ActionError) {
        Object.entries(error.fieldErrors ?? {}).forEach(([field, message]) =>
          setError?.(field as Path<TFieldValues>, { message }),
        )
        toast.error(error.message)
        return
      }

      console.error('Mutation error:', error)
      toast.error('Something went wrong. Please try again.')
    },
  })

export { useActionMutation }
