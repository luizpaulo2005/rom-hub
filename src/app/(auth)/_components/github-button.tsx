'use client'

import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { authClient } from '@/auth/client'
import { Button } from '@/components/ui/button'

const GithubButton = ({ disabled }: { disabled?: boolean }) => {
  const [isPending, setIsPending] = useState(false)

  const handleClick = async () => {
    setIsPending(true)

    // /choose-username manda para / quem já tem username (proxy);
    // sem conta e com cadastro desligado, volta em /sign-in?error=signup_disabled
    const { error } = await authClient.signIn.social({
      provider: 'github',
      callbackURL: '/choose-username',
      errorCallbackURL: '/sign-in',
    })

    if (error) {
      console.error('GitHub sign-in error:', error)
      toast.error('Could not sign in with GitHub. Please try again.')
      setIsPending(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      disabled={disabled || isPending}
      onClick={handleClick}
    >
      {isPending && <Loader2 className="animate-spin" />}
      Continue with GitHub
    </Button>
  )
}

export { GithubButton }
