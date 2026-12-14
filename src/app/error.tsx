'use client'

import Link from 'next/link'
import { useEffect } from 'react'

import { Button, buttonVariants } from '@/components/ui/button'

type ErrorProps = { error: unknown; retry: () => void }

// erro em runtime numa página; o layout raiz continua de pé
const PageError = ({ error, retry }: ErrorProps) => {
  useEffect(() => {
    console.error('Page error:', error)
  }, [error])

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-4 text-center">
        <p className="text-muted-foreground font-mono text-sm">500</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Something went wrong
        </h1>
        <p className="text-muted-foreground text-sm">
          An unexpected error happened while loading this page. Try again in a
          moment.
        </p>
        <div className="flex justify-center gap-2">
          <Link href="/" className={buttonVariants({ variant: 'outline' })}>
            Back to home
          </Link>
          <Button onClick={retry}>Try again</Button>
        </div>
      </div>
    </main>
  )
}

export { PageError as default }
