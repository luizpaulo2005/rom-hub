import { Loader2 } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { getEditorId } from '@/lib/catalog-review'

import { PageContent } from './_components/page-content'
import { getCatalog } from './_lib/queries'

const metadata: Metadata = {
  title: 'Catalog',
}

// o proxy já exige login; aqui falta conferir o cargo (admin)
const CatalogItems = async () => {
  if (!(await getEditorId())) notFound()

  return <PageContent {...await getCatalog()} />
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Catalog</h1>
        <p className="text-muted-foreground text-sm">
          Approved brands, devices, variants and ROMs. Edits go live right away.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="text-muted-foreground flex justify-center py-16">
            <Loader2 className="size-5 animate-spin" />
          </div>
        }
      >
        <CatalogItems />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
