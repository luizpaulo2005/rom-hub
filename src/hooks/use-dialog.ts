import { useState } from 'react'

// o item fica guardado ao fechar para o conteúdo não trocar durante a animação
type DialogState<T> = { open: boolean; item?: T }

const useDialog = <T>() => {
  const [state, setState] = useState<DialogState<T>>({ open: false })

  return {
    ...state,
    openNew: () => setState({ open: true }),
    openWith: (item: T) => setState({ open: true, item }),
    onOpenChange: (open: boolean) => setState((prev) => ({ ...prev, open })),
  }
}

export { useDialog }
