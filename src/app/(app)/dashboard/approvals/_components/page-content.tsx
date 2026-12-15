'use client'

import { type DataTableColumn } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDialog } from '@/hooks/use-dialog'
import { submitterLabel } from '@/lib/submitter-label'

import type {
  Queue,
  QueueBrand,
  QueueDevice,
  QueueMaintainerRequest,
  QueueRequest,
  QueueRom,
  QueueVariant,
} from '../_lib/queries'
import {
  DetailList,
  ExternalLink,
  SpecsTable,
  VariantsTable,
} from './item-details'
import { MaintainerReviewDialog } from './maintainer-review-dialog'
import { QueueTable } from './queue-table'
import { RequestReviewDialog } from './request-review-dialog'
import { ReviewDialog } from './review-dialog'

const mono = (value: string) => <span className="font-mono">{value}</span>

const brandColumns: DataTableColumn<QueueBrand>[] = [
  { header: 'Name', cell: ({ name }) => name, className: 'font-medium' },
  { header: 'Slug', cell: ({ slug }) => mono(slug) },
]

const deviceColumns: DataTableColumn<QueueDevice>[] = [
  {
    header: 'Device',
    cell: ({ marketName, brand }) => (
      <div className="flex flex-col items-start">
        <span className="font-medium">{marketName}</span>
        <span className="text-muted-foreground flex items-center gap-1 text-xs">
          {brand.name}
          {brand.approvalStatus !== 'approved' && (
            <Badge variant="secondary">Brand {brand.approvalStatus}</Badge>
          )}
        </span>
      </div>
    ),
  },
  { header: 'Codename', cell: ({ codename }) => mono(codename) },
  { header: 'Variants', cell: ({ variants }) => variants.length },
]

const variantColumns: DataTableColumn<QueueVariant>[] = [
  {
    header: 'Model',
    cell: ({ model }) => mono(model),
    className: 'font-medium',
  },
  {
    header: 'Device',
    cell: ({ device }) => (
      <div className="flex flex-col">
        <span>{device.marketName}</span>
        <span className="text-muted-foreground font-mono text-xs">
          {device.codename}
        </span>
      </div>
    ),
  },
  { header: 'Region', cell: ({ region }) => region ?? '—' },
]

const romColumns: DataTableColumn<QueueRom>[] = [
  { header: 'Name', cell: ({ name }) => name, className: 'font-medium' },
  { header: 'Slug', cell: ({ slug }) => mono(slug) },
]

const requestColumns: DataTableColumn<QueueRequest>[] = [
  { header: 'Device', cell: ({ model }) => model, className: 'font-medium' },
  {
    header: 'Codename',
    cell: ({ codename }) => (codename ? mono(codename) : '—'),
  },
]

const maintainerColumns: DataTableColumn<QueueMaintainerRequest>[] = [
  {
    header: 'Message',
    cell: ({ message }) => (
      <span className="line-clamp-2 whitespace-normal">
        {message ?? <span className="text-muted-foreground">—</span>}
      </span>
    ),
  },
]

// device só é aprovado depois da brand; o servidor confere de novo
const brandBlockedReason = ({ name, approvalStatus }: QueueDevice['brand']) => {
  if (approvalStatus === 'pending') {
    return `The brand ${name} is still pending. Approve it first, or reject this device.`
  }

  if (approvalStatus === 'rejected') {
    return `The brand ${name} was rejected. Reject this device so the author can pick another brand.`
  }

  return null
}

const PageContent = ({
  brands,
  devices,
  variants,
  roms,
  requests,
  maintainerRequests,
  deviceOptions,
}: Queue) => {
  const brandDialog = useDialog<QueueBrand>()
  const deviceDialog = useDialog<QueueDevice>()
  const variantDialog = useDialog<QueueVariant>()
  const romDialog = useDialog<QueueRom>()
  const requestDialog = useDialog<QueueRequest>()
  const maintainerDialog = useDialog<QueueMaintainerRequest>()

  const brand = brandDialog.item
  const device = deviceDialog.item
  const variant = variantDialog.item
  const rom = romDialog.item

  const tabs = [
    { value: 'brands', label: 'Brands', count: brands.length },
    { value: 'devices', label: 'Devices', count: devices.length },
    { value: 'variants', label: 'Variants', count: variants.length },
    { value: 'roms', label: 'ROMs', count: roms.length },
    { value: 'requests', label: 'Requests', count: requests.length },
    {
      value: 'maintainers',
      label: 'Maintainers',
      count: maintainerRequests.length,
    },
  ]

  return (
    <>
      <Tabs defaultValue="brands">
        <TabsList>
          {tabs.map(({ value, label, count }) => (
            <TabsTrigger key={value} value={value}>
              {label}
              <span className="text-muted-foreground tabular-nums">
                {count}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="brands">
          <QueueTable
            rows={brands}
            columns={brandColumns}
            emptyMessage="No brands waiting for review."
            onReview={brandDialog.openWith}
          />
        </TabsContent>
        <TabsContent value="devices">
          <QueueTable
            rows={devices}
            columns={deviceColumns}
            emptyMessage="No devices waiting for review."
            onReview={deviceDialog.openWith}
          />
        </TabsContent>
        <TabsContent value="variants">
          <QueueTable
            rows={variants}
            columns={variantColumns}
            emptyMessage="No variants waiting for review."
            onReview={variantDialog.openWith}
          />
        </TabsContent>
        <TabsContent value="roms">
          <QueueTable
            rows={roms}
            columns={romColumns}
            emptyMessage="No ROMs waiting for review."
            onReview={romDialog.openWith}
          />
        </TabsContent>
        <TabsContent value="requests">
          <QueueTable
            rows={requests}
            columns={requestColumns}
            emptyMessage="No device requests waiting for review."
            onReview={requestDialog.openWith}
          />
        </TabsContent>
        <TabsContent value="maintainers">
          <QueueTable
            rows={maintainerRequests}
            columns={maintainerColumns}
            emptyMessage="No maintainer requests waiting for review."
            onReview={maintainerDialog.openWith}
          />
        </TabsContent>
      </Tabs>
      <MaintainerReviewDialog
        open={maintainerDialog.open}
        onOpenChange={maintainerDialog.onOpenChange}
        request={maintainerDialog.item}
      />
      <RequestReviewDialog
        open={requestDialog.open}
        onOpenChange={requestDialog.onOpenChange}
        request={requestDialog.item}
        deviceOptions={deviceOptions}
      />
      <ReviewDialog
        open={brandDialog.open}
        onOpenChange={brandDialog.onOpenChange}
        kind="brand"
        itemId={brand?.id}
        title="Review brand"
        description={`Submitted by ${submitterLabel(brand?.submitter ?? null)}.`}
      >
        {brand && (
          <DetailList
            details={[
              { label: 'Name', value: brand.name },
              { label: 'Slug', value: mono(brand.slug) },
            ]}
          />
        )}
      </ReviewDialog>
      <ReviewDialog
        open={deviceDialog.open}
        onOpenChange={deviceDialog.onOpenChange}
        kind="device"
        itemId={device?.id}
        title="Review device"
        description={`Submitted by ${submitterLabel(device?.submitter ?? null)}. Its variants are reviewed together.`}
        blockedReason={device && brandBlockedReason(device.brand)}
        className="sm:max-w-2xl"
      >
        {device && (
          <>
            <DetailList
              details={[
                { label: 'Brand', value: device.brand.name },
                { label: 'Market name', value: device.marketName },
                { label: 'Codename', value: mono(device.codename) },
                { label: 'SoC', value: device.soc },
                { label: 'Release year', value: device.releaseYear },
                { label: 'Launch Android', value: device.launchAndroid },
                {
                  label: 'Last official Android',
                  value: device.lastOfficialAndroid,
                },
              ]}
            />
            <Separator />
            <section className="flex flex-col gap-2">
              <h3 className="font-medium">Specs</h3>
              <SpecsTable specs={device.specs} />
            </section>
            <Separator />
            <section className="flex flex-col gap-2">
              <h3 className="font-medium">Variants</h3>
              <VariantsTable variants={device.variants} />
            </section>
          </>
        )}
      </ReviewDialog>
      <ReviewDialog
        open={variantDialog.open}
        onOpenChange={variantDialog.onOpenChange}
        kind="variant"
        itemId={variant?.id}
        title="Review variant"
        description={`Submitted by ${submitterLabel(variant?.submitter ?? null)}.`}
      >
        {variant && (
          <DetailList
            details={[
              {
                label: 'Device',
                value: `${variant.device.marketName} (${variant.device.codename})`,
              },
              { label: 'Model', value: mono(variant.model) },
              { label: 'Region', value: variant.region },
              { label: 'Notes', value: variant.notes },
            ]}
          />
        )}
      </ReviewDialog>
      <ReviewDialog
        open={romDialog.open}
        onOpenChange={romDialog.onOpenChange}
        kind="rom"
        itemId={rom?.id}
        title="Review ROM"
        description={`Submitted by ${submitterLabel(rom?.submitter ?? null)}.`}
      >
        {rom && (
          <DetailList
            details={[
              { label: 'Name', value: rom.name },
              { label: 'Slug', value: mono(rom.slug) },
              { label: 'Website', value: <ExternalLink href={rom.website} /> },
              {
                label: 'Source repository',
                value: <ExternalLink href={rom.sourceRepo} />,
              },
            ]}
          />
        )}
      </ReviewDialog>
    </>
  )
}

export { PageContent }
