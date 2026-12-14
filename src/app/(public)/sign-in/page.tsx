import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Suspense } from 'react'

import { envServer } from '@/lib/env-server'

import { PageContent } from './_components/page-content'

const metadata: Metadata = {
  title: 'Sign in',
}

const SignInForm = async () => {
  // lê o ALLOW_REGISTRATION em runtime, não no build
  await connection()

  return <PageContent allowRegistration={envServer.ALLOW_REGISTRATION} />
}

const Page = () => {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  )
}

export { metadata, Page as default }
