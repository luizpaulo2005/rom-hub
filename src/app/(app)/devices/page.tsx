import type { Metadata } from 'next'
import { Suspense } from 'react'

import { DeviceCard } from '@/components/device-card'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { PageLoader } from '@/components/page-loader'

import { getDevices } from './_lib/queries'

const metadata: Metadata = {
  title: 'Devices',
}

const DeviceList = async () => {
  const devices = await getDevices()

  if (devices.length === 0) {
    return <EmptyState>No devices in the catalog yet.</EmptyState>
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {devices.map(({ codename, marketName, brand, projects }) => (
        <DeviceCard
          key={codename}
          codename={codename}
          marketName={marketName}
          brandName={brand.name}
          supported={projects.length > 0}
        />
      ))}
    </div>
  )
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <PageHeader
        title="Devices"
        description="Supported devices have an active or beta public project."
      />
      <Suspense fallback={<PageLoader />}>
        <DeviceList />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
