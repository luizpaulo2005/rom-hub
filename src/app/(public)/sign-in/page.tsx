import { connection } from 'next/server'
import { Suspense } from 'react'

import { envServer } from '@/lib/env-server'

import { PageContent } from './_components/page-content'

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

export default Page
