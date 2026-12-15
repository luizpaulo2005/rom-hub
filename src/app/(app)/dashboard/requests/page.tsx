import { Loader2 } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { getUserIdWithPermission } from '@/auth/permission'

import { PageContent } from './_components/page-content'
import { getRequests } from './_lib/queries'

const metadata: Metadata = {
  title: 'My requests',
}

// o proxy já exige login; todo cargo pode pedir device
const Requests = async () => {
  const userId = await getUserIdWithPermission({ deviceRequest: ['create'] })

  if (!userId) notFound()

  return <PageContent {...await getRequests(userId)} />
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">My requests</h1>
        <p className="text-muted-foreground text-sm">
          Devices you asked to be added to the catalog and bugs you reported.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="text-muted-foreground flex justify-center py-16">
            <Loader2 className="size-5 animate-spin" />
          </div>
        }
      >
        <Requests />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
