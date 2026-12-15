import { Loader2 } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { getUserIdWithPermission } from '@/auth/permission'

import { PageContent } from './_components/page-content'
import { getNotices } from './_lib/queries'

const metadata: Metadata = {
  title: 'Notices',
}

// o proxy já exige login; aqui falta conferir o cargo (admin)
const Notices = async () => {
  if (!(await getUserIdWithPermission({ notice: ['create'] }))) notFound()

  return <PageContent notices={await getNotices()} />
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Notices</h1>
        <p className="text-muted-foreground text-sm">
          Announcements shown on the status page. Active warning and critical
          notices also show as a banner on every page.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="text-muted-foreground flex justify-center py-16">
            <Loader2 className="size-5 animate-spin" />
          </div>
        }
      >
        <Notices />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
