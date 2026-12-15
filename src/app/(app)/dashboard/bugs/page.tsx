import { Loader2 } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { getUserIdWithPermission } from '@/auth/permission'

import { PageContent } from './_components/page-content'
import { getBugs } from './_lib/queries'

const metadata: Metadata = {
  title: 'My bugs',
}

// o proxy já exige login; aqui falta conferir o cargo (maintainer ou admin)
const Bugs = async () => {
  const userId = await getUserIdWithPermission({ project: ['update'] })

  if (!userId) notFound()

  return <PageContent {...await getBugs(userId)} />
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">My bugs</h1>
        <p className="text-muted-foreground text-sm">
          Known issues of your projects. A bug stays open until the release that
          fixes it. Reports sent by users wait for your triage in Reports.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="text-muted-foreground flex justify-center py-16">
            <Loader2 className="size-5 animate-spin" />
          </div>
        }
      >
        <Bugs />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
