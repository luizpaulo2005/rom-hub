import { Tag } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'

import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { PageLoader } from '@/components/page-loader'

import { getBrands } from './_lib/queries'

const metadata: Metadata = {
  title: 'Brands',
}

const BrandList = async () => {
  const brands = await getBrands()

  if (brands.length === 0) {
    return <EmptyState>No brands in the catalog yet.</EmptyState>
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {brands.map(({ slug, name, devices }) => (
        <Link
          key={slug}
          href={`/brands/${slug}`}
          className="ring-foreground/10 hover:bg-muted/50 flex flex-col gap-2 rounded-xl p-4 ring-1 transition-colors"
        >
          <Tag className="text-muted-foreground size-4" />
          <span className="font-medium">{name}</span>
          <span className="text-muted-foreground text-sm">
            {devices.length} device{devices.length === 1 ? '' : 's'}
          </span>
        </Link>
      ))}
    </div>
  )
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <PageHeader title="Brands" description="Device makers in the catalog." />
      <Suspense fallback={<PageLoader />}>
        <BrandList />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
