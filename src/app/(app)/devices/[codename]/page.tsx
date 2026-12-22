import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { DataTable, type DataTableColumn } from '@/components/data-table'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { PageLoader } from '@/components/page-loader'
import { ProjectCard } from '@/components/project-card'
import { Section } from '@/components/section'
import { Badge } from '@/components/ui/badge'
import { supportedStatuses } from '@/lib/public'

import { type DeviceDetails, getDevice } from '../_lib/queries'
import { DeviceSpecs } from './_components/device-specs'

type Variant = DeviceDetails['variants'][number]

const variantColumns: DataTableColumn<Variant>[] = [
  {
    header: 'Model',
    cell: ({ model }) => <span className="font-mono">{model}</span>,
    className: 'font-medium',
  },
  { header: 'Region', cell: ({ region }) => region ?? '—' },
  {
    header: 'Notes',
    cell: ({ notes }) => notes ?? '—',
    className: 'text-muted-foreground whitespace-normal',
  },
]

const generateMetadata = async ({
  params,
}: PageProps<'/devices/[codename]'>): Promise<Metadata> => {
  const device = await getDevice((await params).codename)

  return {
    title: device
      ? `${device.marketName} (${device.codename})`
      : 'Device not found',
  }
}

const DeviceView = async ({
  params,
}: Pick<PageProps<'/devices/[codename]'>, 'params'>) => {
  const device = await getDevice((await params).codename)

  if (!device) notFound()

  const supported = device.projects.some(({ status }) =>
    supportedStatuses.includes(status),
  )

  const facts = [
    { label: 'SoC', value: device.soc },
    { label: 'Release year', value: device.releaseYear },
    { label: 'Launch Android', value: device.launchAndroid },
    { label: 'Last official Android', value: device.lastOfficialAndroid },
  ]

  return (
    <>
      <PageHeader
        title={device.marketName}
        aside={supported && <Badge variant="secondary">Supported</Badge>}
        description={
          <>
            <Link
              href={`/brands/${device.brand.slug}`}
              className="text-foreground underline-offset-4 hover:underline"
            >
              {device.brand.name}
            </Link>
            {' · '}
            <span className="font-mono">{device.codename}</span>
          </>
        }
      />
      <div className="flex flex-col gap-10">
        <dl className="ring-foreground/10 grid gap-4 rounded-xl p-4 ring-1 sm:grid-cols-4">
          {facts.map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">{label}</dt>
              <dd className="text-sm font-medium">{value ?? '—'}</dd>
            </div>
          ))}
        </dl>
        <Section
          title="Projects"
          description="Public ROM builds for this device."
        >
          {device.projects.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {device.projects.map(
                ({ slug, name, status, distribution, rom }) => (
                  <ProjectCard
                    key={slug}
                    slug={slug}
                    name={name}
                    status={status}
                    distribution={distribution}
                    subtitle={rom.name}
                  />
                ),
              )}
            </div>
          ) : (
            <EmptyState>No public projects for this device yet.</EmptyState>
          )}
        </Section>
        <Section
          title="Variants"
          description="Model numbers of this device, like regional versions."
        >
          <DataTable
            rows={device.variants}
            columns={variantColumns}
            emptyMessage="No variants listed yet."
          />
        </Section>
        <Section title="Specs">
          {device.specs.length > 0 ? (
            <DeviceSpecs specs={device.specs} />
          ) : (
            <EmptyState>No specs listed yet.</EmptyState>
          )}
        </Section>
      </div>
    </>
  )
}

const Page = ({ params }: PageProps<'/devices/[codename]'>) => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <Suspense fallback={<PageLoader />}>
        <DeviceView params={params} />
      </Suspense>
    </div>
  )
}

export { generateMetadata, Page as default }
