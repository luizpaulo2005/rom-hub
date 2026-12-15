import { Loader2 } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { getSession, hasPermission } from '@/auth/permission'

import { PageContent } from './_components/page-content'
import { getRequests } from './_lib/queries'

const metadata: Metadata = {
  title: 'My requests',
}

// o proxy já exige login; todo cargo pode pedir device, só o user pede para
// virar maintainer
const Requests = async () => {
  const session = await getSession()

  if (!session) notFound()

  const { id, role } = session.user
  const [canRequestDevice, canRequestMaintainer] = await Promise.all([
    hasPermission(role, { deviceRequest: ['create'] }),
    hasPermission(role, { maintainerRequest: ['create'] }),
  ])

  if (!canRequestDevice) notFound()

  return (
    <PageContent
      {...await getRequests(id)}
      canRequestMaintainer={canRequestMaintainer}
    />
  )
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">My requests</h1>
        <p className="text-muted-foreground text-sm">
          Devices you asked to be added to the catalog, bugs you reported and
          maintainer access.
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
