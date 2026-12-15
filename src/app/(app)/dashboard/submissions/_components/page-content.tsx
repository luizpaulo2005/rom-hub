'use client'

import { saveBrand } from '@/actions/brands'
import { saveDevice, saveVariant } from '@/actions/devices'
import { saveRom } from '@/actions/roms'
import { BrandDialog } from '@/components/catalog/brand-dialog'
import { DeviceDialog } from '@/components/catalog/device-dialog'
import { RomDialog } from '@/components/catalog/rom-dialog'
import { VariantDialog } from '@/components/catalog/variant-dialog'
import { type DataTableColumn } from '@/components/data-table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDialog } from '@/hooks/use-dialog'

import type {
  BrandRow,
  DeviceRow,
  RomRow,
  Submissions,
  VariantRow,
} from '../_lib/queries'
import { reviewHint, savedMessage } from '../_lib/review-hint'
import { SubmissionsTable } from './submissions-table'

const mono = (value: string) => <span className="font-mono">{value}</span>

const brandColumns: DataTableColumn<BrandRow>[] = [
  { header: 'Name', cell: ({ name }) => name, className: 'font-medium' },
  { header: 'Slug', cell: ({ slug }) => mono(slug) },
]

const deviceColumns: DataTableColumn<DeviceRow>[] = [
  {
    header: 'Device',
    cell: ({ marketName, brand }) => (
      <div className="flex flex-col">
        <span className="font-medium">{marketName}</span>
        <span className="text-muted-foreground text-xs">{brand.name}</span>
      </div>
    ),
  },
  { header: 'Codename', cell: ({ codename }) => mono(codename) },
  { header: 'Variants', cell: ({ variants }) => variants.length },
]

const variantColumns: DataTableColumn<VariantRow>[] = [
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

const romColumns: DataTableColumn<RomRow>[] = [
  { header: 'Name', cell: ({ name }) => name, className: 'font-medium' },
  { header: 'Slug', cell: ({ slug }) => mono(slug) },
]

type PageContentProps = Submissions & { canReview: boolean }

const PageContent = ({
  brands,
  devices,
  variants,
  roms,
  brandOptions,
  deviceOptions,
  canReview,
}: PageContentProps) => {
  const brandDialog = useDialog<BrandRow>()
  const deviceDialog = useDialog<DeviceRow>()
  const variantDialog = useDialog<VariantRow>()
  const romDialog = useDialog<RomRow>()

  const tabs = [
    { value: 'brands', label: 'Brands', count: brands.length },
    { value: 'devices', label: 'Devices', count: devices.length },
    { value: 'variants', label: 'Variants', count: variants.length },
    { value: 'roms', label: 'ROMs', count: roms.length },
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
          <SubmissionsTable
            rows={brands}
            columns={brandColumns}
            itemLabel="brand"
            emptyMessage="You haven't submitted any brands yet."
            onNew={brandDialog.openNew}
            onEdit={brandDialog.openWith}
          />
        </TabsContent>
        <TabsContent value="devices">
          <SubmissionsTable
            rows={devices}
            columns={deviceColumns}
            itemLabel="device"
            emptyMessage="You haven't submitted any devices yet."
            onNew={deviceDialog.openNew}
            onEdit={deviceDialog.openWith}
          />
        </TabsContent>
        <TabsContent value="variants">
          <SubmissionsTable
            rows={variants}
            columns={variantColumns}
            itemLabel="variant"
            emptyMessage="You haven't submitted variants for approved devices yet."
            onNew={variantDialog.openNew}
            onEdit={variantDialog.openWith}
          />
        </TabsContent>
        <TabsContent value="roms">
          <SubmissionsTable
            rows={roms}
            columns={romColumns}
            itemLabel="ROM"
            emptyMessage="You haven't submitted any ROMs yet."
            onNew={romDialog.openNew}
            onEdit={romDialog.openWith}
          />
        </TabsContent>
      </Tabs>
      <BrandDialog
        open={brandDialog.open}
        onOpenChange={brandDialog.onOpenChange}
        brand={brandDialog.item}
        save={saveBrand}
        description={reviewHint(canReview, !!brandDialog.item)}
        successMessage={savedMessage('Brand', canReview, !!brandDialog.item)}
      />
      <DeviceDialog
        open={deviceDialog.open}
        onOpenChange={deviceDialog.onOpenChange}
        device={deviceDialog.item}
        brandOptions={brandOptions}
        save={saveDevice}
        description={reviewHint(canReview, !!deviceDialog.item)}
        successMessage={savedMessage('Device', canReview, !!deviceDialog.item)}
        brandHint={
          canReview ? undefined : 'Approved brands and your own pending ones.'
        }
      />
      <VariantDialog
        open={variantDialog.open}
        onOpenChange={variantDialog.onOpenChange}
        variant={variantDialog.item}
        deviceOptions={deviceOptions}
        save={saveVariant}
        description={reviewHint(canReview, !!variantDialog.item)}
        successMessage={savedMessage(
          'Variant',
          canReview,
          !!variantDialog.item,
        )}
      />
      <RomDialog
        open={romDialog.open}
        onOpenChange={romDialog.onOpenChange}
        rom={romDialog.item}
        save={saveRom}
        description={reviewHint(canReview, !!romDialog.item)}
        successMessage={savedMessage('ROM', canReview, !!romDialog.item)}
      />
    </>
  )
}

export { PageContent }
