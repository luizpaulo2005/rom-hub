import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { toast } from 'sonner'

import type { ActionResult } from '@/lib/action-result'

// chama a server action e aplica o resultado no form: erros por campo vão
// para o setError (null quando não há form), a mensagem geral para o toast.
// Devolve true no sucesso
const submitAction = async <T extends FieldValues>(
  action: () => Promise<ActionResult>,
  setError: UseFormSetError<T> | null,
  successMessage: string,
) => {
  try {
    const result = await action()

    if (result.ok) {
      toast.success(successMessage)
      return true
    }

    Object.entries(result.fieldErrors ?? {}).forEach(([field, message]) =>
      setError?.(field as Path<T>, { message }),
    )
    toast.error(result.error)
  } catch (error) {
    console.error('Submission error:', error)
    toast.error('Something went wrong. Please try again.')
  }

  return false
}

export { submitAction }
