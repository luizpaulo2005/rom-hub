import { Layers } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'

import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { PageLoader } from '@/components/page-loader'
import { RomStatusBadge } from '@/components/status-badges'

import { getRoms } from './_lib/queries'

const metadata: Metadata = {
  title: 'ROMs',
}

const RomList = async () => {
  const roms = await getRoms()

  if (roms.length === 0) {
    return <EmptyState>No ROMs in the catalog yet.</EmptyState>
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {roms.map(({ slug, name, status, projects }) => (
        <Link
          key={slug}
          href={`/roms/${slug}`}
          className="ring-foreground/10 hover:bg-muted/50 flex flex-col gap-2 rounded-xl p-4 ring-1 transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <Layers className="text-muted-foreground size-4" />
            <RomStatusBadge status={status} />
          </div>
          <span className="font-medium">{name}</span>
          <span className="text-muted-foreground text-sm">
            {projects.length} project{projects.length === 1 ? '' : 's'}
          </span>
        </Link>
      ))}
    </div>
  )
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <PageHeader
        title="ROMs"
        description="Custom ROMs with builds on rom.hub."
      />
      <Suspense fallback={<PageLoader />}>
        <RomList />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
