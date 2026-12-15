import { Loader2 } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { getUserIdWithPermission } from '@/auth/permission'

import { PageContent } from './_components/page-content'
import { getReleases } from './_lib/queries'

const metadata: Metadata = {
  title: 'My releases',
}

// o proxy já exige login; aqui falta conferir o cargo (maintainer ou admin)
const Releases = async () => {
  const userId = await getUserIdWithPermission({ project: ['update'] })

  if (!userId) notFound()

  return <PageContent {...await getReleases(userId)} />
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">My releases</h1>
        <p className="text-muted-foreground text-sm">
          Builds of your projects. Only published releases of public projects
          are visible to others.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="text-muted-foreground flex justify-center py-16">
            <Loader2 className="size-5 animate-spin" />
          </div>
        }
      >
        <Releases />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
