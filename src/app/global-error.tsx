'use client'

import './globals.css'

import { useEffect } from 'react'

import { Button } from '@/components/ui/button'

type GlobalErrorProps = { error: unknown; retry: () => void }

// erro no próprio layout raiz: substitui o documento inteiro, por isso traz
// <html>, <body> e o CSS global por conta própria (sem tema nem fontes)
const GlobalError = ({ error, retry }: GlobalErrorProps) => {
  useEffect(() => {
    console.error('Global error:', error)
  }, [error])

  return (
    <html lang="en">
      <body>
        <main className="flex min-h-screen items-center justify-center p-4">
          <div className="w-full max-w-sm space-y-4 text-center">
            <p className="text-muted-foreground font-mono text-sm">500</p>
            <h1 className="text-2xl font-semibold tracking-tight">
              Something went wrong
            </h1>
            <p className="text-muted-foreground text-sm">
              rom.hub failed to load. Try again in a moment.
            </p>
            <Button onClick={retry}>Try again</Button>
          </div>
        </main>
      </body>
    </html>
  )
}

export { GlobalError as default }
