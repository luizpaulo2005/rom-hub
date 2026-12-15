import { Loader2 } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { getSubmitter } from '@/lib/catalog-submission'

import { PageContent } from './_components/page-content'
import { getSubmissions } from './_lib/queries'

const metadata: Metadata = {
  title: 'My submissions',
}

// o proxy já exige login; aqui falta conferir o cargo (maintainer ou admin)
const Submissions = async () => {
  const submitter = await getSubmitter()

  if (!submitter) notFound()

  const data = await getSubmissions(submitter.userId, submitter.canReview)

  return <PageContent {...data} canReview={submitter.canReview} />
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">
          My submissions
        </h1>
        <p className="text-muted-foreground text-sm">
          Brands, devices, variants and ROMs you sent to the catalog.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="text-muted-foreground flex justify-center py-16">
            <Loader2 className="size-5 animate-spin" />
          </div>
        }
      >
        <Submissions />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
