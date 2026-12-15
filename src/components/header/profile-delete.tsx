'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { deleteAccount } from '@/actions/account'
import { authClient } from '@/auth/client'
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog'
import { Button } from '@/components/ui/button'

// onClose fecha o diálogo de perfil ao seguir o link da política
const ProfileDelete = ({ onClose }: { onClose: () => void }) => {
  const { push, refresh } = useRouter()
  const [open, setOpen] = useState(false)

  // a sessão já sumiu em cascata; o signOut só limpa o cookie e o estado
  const handleDelete = async () => {
    const result = await deleteAccount()

    if (result.ok) {
      await authClient.signOut()
      push('/')
      refresh()
    }

    return result
  }

  return (
    <section className="space-y-3">
      <div>
        <h3 className="font-medium">Delete account</h3>
        <p className="text-muted-foreground">
          Removes your account and personal data. Your comments and bug reports
          stay, shown as &quot;Deleted user&quot;. See the{' '}
          <Link
            href="/privacy"
            className="underline underline-offset-4"
            onClick={onClose}
          >
            privacy policy
          </Link>
          .
        </p>
      </div>
      <Button variant="destructive" size="sm" onClick={() => setOpen(true)}>
        Delete account
      </Button>
      <ConfirmDeleteDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete your account?"
        description="This can't be undone. You will be signed out and your account, sessions and device requests will be erased."
        successMessage="Your account was deleted."
        onConfirm={handleDelete}
      />
    </section>
  )
}

export { ProfileDelete }
