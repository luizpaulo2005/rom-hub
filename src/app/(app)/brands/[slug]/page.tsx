import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { DeviceCard } from '@/components/device-card'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { PageLoader } from '@/components/page-loader'

import { getBrand } from '../_lib/queries'

const generateMetadata = async ({
  params,
}: PageProps<'/brands/[slug]'>): Promise<Metadata> => {
  const brand = await getBrand((await params).slug)

  return { title: brand?.name ?? 'Brand not found' }
}

const BrandDetails = async ({
  params,
}: Pick<PageProps<'/brands/[slug]'>, 'params'>) => {
  const brand = await getBrand((await params).slug)

  if (!brand) notFound()

  return (
    <>
      <PageHeader title={brand.name} description="Devices of this brand." />
      {brand.devices.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {brand.devices.map(({ codename, marketName, projects }) => (
            <DeviceCard
              key={codename}
              codename={codename}
              marketName={marketName}
              supported={projects.length > 0}
            />
          ))}
        </div>
      ) : (
        <EmptyState>No devices of this brand yet.</EmptyState>
      )}
    </>
  )
}

const Page = ({ params }: PageProps<'/brands/[slug]'>) => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <Suspense fallback={<PageLoader />}>
        <BrandDetails params={params} />
      </Suspense>
    </div>
  )
}

export { generateMetadata, Page as default }
