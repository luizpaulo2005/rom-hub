'use client'

import { useQuery } from '@tanstack/react-query'
import { Check, Loader2 } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

import { authClient } from '@/auth/client'
import { Button } from '@/components/ui/button'

const ProfileGithub = () => {
  const pathname = usePathname()
  const [isLinking, setIsLinking] = useState(false)
  const { data: accounts, isPending } = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => {
      const { data, error } = await authClient.listAccounts()

      if (error) throw error

      return data
    },
  })

  const hasGithub = accounts?.some(({ providerId }) => providerId === 'github')

  const handleConnect = async () => {
    setIsLinking(true)

    try {
      const { error } = await authClient.linkSocial({
        provider: 'github',
        callbackURL: pathname,
      })

      if (error) {
        console.error('Link GitHub error:', error)
        toast.error('Could not connect GitHub. Please try again.')
        setIsLinking(false)
      }
    } catch (error) {
      console.error('Link GitHub error:', error)
      toast.error('Something went wrong. Please try again.')
      setIsLinking(false)
    }
  }

  return (
    <section className="space-y-3">
      <div>
        <h3 className="font-medium">Connected accounts</h3>
        <p className="text-muted-foreground">
          Sign in with a connected account instead of your password.
        </p>
      </div>
      <div className="ring-foreground/10 flex items-center justify-between rounded-xl p-3 ring-1">
        <span className="font-medium">GitHub</span>
        {isPending ? (
          <Loader2 className="text-muted-foreground size-4 animate-spin" />
        ) : hasGithub ? (
          <span className="text-muted-foreground flex items-center gap-1">
            <Check className="size-4" />
            Connected
          </span>
        ) : (
          <Button
            variant="outline"
            size="sm"
            disabled={isLinking}
            onClick={handleConnect}
          >
            {isLinking && <Loader2 className="animate-spin" />}
            Connect
          </Button>
        )}
      </div>
    </section>
  )
}

export { ProfileGithub }
