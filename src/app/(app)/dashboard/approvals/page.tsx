import { Loader2 } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { getReviewerId } from '@/lib/catalog-review'

import { PageContent } from './_components/page-content'
import { getQueue } from './_lib/queries'

const metadata: Metadata = {
  title: 'Approvals',
}

// o proxy já exige login; aqui falta conferir o cargo (admin)
const Queue = async () => {
  if (!(await getReviewerId())) notFound()

  return <PageContent {...await getQueue()} />
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Approvals</h1>
        <p className="text-muted-foreground text-sm">
          Catalog submissions, device and maintainer requests waiting for
          review, oldest first.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="text-muted-foreground flex justify-center py-16">
            <Loader2 className="size-5 animate-spin" />
          </div>
        }
      >
        <Queue />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
