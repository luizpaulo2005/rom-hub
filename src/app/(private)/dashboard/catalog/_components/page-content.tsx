'use client'

import { Pencil } from 'lucide-react'

import { updateApprovedBrand } from '@/actions/brands'
import { updateApprovedDevice, updateApprovedVariant } from '@/actions/devices'
import { updateApprovedRom } from '@/actions/roms'
import { BrandDialog } from '@/components/catalog/brand-dialog'
import { DeviceDialog } from '@/components/catalog/device-dialog'
import { RomDialog } from '@/components/catalog/rom-dialog'
import { VariantDialog } from '@/components/catalog/variant-dialog'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDialog } from '@/hooks/use-dialog'
import { formatDate } from '@/lib/date'
import { submitterLabel } from '@/lib/submitter-label'

import type {
  Catalog,
  CatalogBrand,
  CatalogDevice,
  CatalogRom,
  CatalogVariant,
} from '../_lib/queries'
import { RomStatusSelect } from './rom-status-select'

const editHint = 'Changes go live right away and keep the item approved.'

const mono = (value: string) => <span className="font-mono">{value}</span>

type Row = {
  id: string
  reviewedAt: Date | null
  submitter: { name: string; username: string | null } | null
}

// colunas comuns: autor, data da aprovação e botão de editar
const withCommonColumns = <T extends Row>(
  columns: DataTableColumn<T>[],
  itemLabel: string,
  onEdit: (row: T) => void,
): DataTableColumn<T>[] => [
  ...columns,
  { header: 'Added by', cell: ({ submitter }) => submitterLabel(submitter) },
  {
    header: 'Approved',
    cell: ({ reviewedAt }) => (reviewedAt ? formatDate(reviewedAt) : '—'),
    className: 'text-muted-foreground',
  },
  {
    header: 'Actions',
    srOnlyHeader: true,
    cell: (row) => (
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Edit ${itemLabel}`}
        onClick={() => onEdit(row)}
      >
        <Pencil />
      </Button>
    ),
  },
]

const brandColumns: DataTableColumn<CatalogBrand>[] = [
  { header: 'Name', cell: ({ name }) => name, className: 'font-medium' },
  { header: 'Slug', cell: ({ slug }) => mono(slug) },
]

const deviceColumns: DataTableColumn<CatalogDevice>[] = [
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
]

const variantColumns: DataTableColumn<CatalogVariant>[] = [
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

const romColumns: DataTableColumn<CatalogRom>[] = [
  { header: 'Name', cell: ({ name }) => name, className: 'font-medium' },
  { header: 'Slug', cell: ({ slug }) => mono(slug) },
  {
    header: 'Status',
    cell: ({ id, name, status }) => (
      <RomStatusSelect romId={id} romName={name} status={status} />
    ),
  },
]

const PageContent = ({
  brands,
  devices,
  variants,
  roms,
  brandOptions,
  deviceOptions,
}: Catalog) => {
  const brandDialog = useDialog<CatalogBrand>()
  const deviceDialog = useDialog<CatalogDevice>()
  const variantDialog = useDialog<CatalogVariant>()
  const romDialog = useDialog<CatalogRom>()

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
          <DataTable
            rows={brands}
            columns={withCommonColumns(
              brandColumns,
              'brand',
              brandDialog.openWith,
            )}
            emptyMessage="No approved brands yet."
          />
        </TabsContent>
        <TabsContent value="devices">
          <DataTable
            rows={devices}
            columns={withCommonColumns(
              deviceColumns,
              'device',
              deviceDialog.openWith,
            )}
            emptyMessage="No approved devices yet."
          />
        </TabsContent>
        <TabsContent value="variants">
          <DataTable
            rows={variants}
            columns={withCommonColumns(
              variantColumns,
              'variant',
              variantDialog.openWith,
            )}
            emptyMessage="No approved variants yet."
          />
        </TabsContent>
        <TabsContent value="roms">
          <DataTable
            rows={roms}
            columns={withCommonColumns(romColumns, 'ROM', romDialog.openWith)}
            emptyMessage="No approved ROMs yet."
          />
        </TabsContent>
      </Tabs>
      <BrandDialog
        open={brandDialog.open}
        onOpenChange={brandDialog.onOpenChange}
        brand={brandDialog.item}
        save={updateApprovedBrand}
        description={editHint}
        successMessage="Brand saved."
      />
      <DeviceDialog
        open={deviceDialog.open}
        onOpenChange={deviceDialog.onOpenChange}
        device={deviceDialog.item}
        brandOptions={brandOptions}
        save={updateApprovedDevice}
        description={editHint}
        successMessage="Device saved."
        showVariants={false}
      />
      <VariantDialog
        open={variantDialog.open}
        onOpenChange={variantDialog.onOpenChange}
        variant={variantDialog.item}
        deviceOptions={deviceOptions}
        save={updateApprovedVariant}
        description={editHint}
        successMessage="Variant saved."
      />
      <RomDialog
        open={romDialog.open}
        onOpenChange={romDialog.onOpenChange}
        rom={romDialog.item}
        save={updateApprovedRom}
        description={editHint}
        successMessage="ROM saved."
      />
    </>
  )
}

export { PageContent }
