'use client'

import { Loader2 } from 'lucide-react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useActionMutation } from '@/hooks/use-action-mutation'
import type { ActionResult } from '@/lib/action-result'

type ConfirmDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  successMessage: string
  onConfirm: () => Promise<ActionResult>
}

// confirmação de exclusão: fica aberta enquanto apaga e fecha no sucesso
const ConfirmDeleteDialog = ({
  open,
  onOpenChange,
  title,
  description,
  successMessage,
  onConfirm,
}: ConfirmDeleteDialogProps) => {
  const { mutate, isPending } = useActionMutation({
    action: onConfirm,
    successMessage,
    onSuccess: () => onOpenChange(false),
  })

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => !isPending && onOpenChange(next)}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={() => mutate(undefined)}
          >
            {isPending && <Loader2 className="animate-spin" />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { ConfirmDeleteDialog }
