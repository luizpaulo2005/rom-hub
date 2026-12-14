'use client'

import { useState } from 'react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import type {
  BrandRow,
  DeviceRow,
  RomRow,
  Submissions,
  VariantRow,
} from '../_lib/queries'
import { BrandDialog } from './brand-dialog'
import { DeviceDialog } from './device-dialog'
import { RomDialog } from './rom-dialog'
import { type Column, SubmissionsTable } from './submissions-table'
import { VariantDialog } from './variant-dialog'

// o item fica guardado ao fechar para o conteúdo não trocar durante a animação
type DialogState<T> = { open: boolean; item?: T }

const useDialog = <T,>() => {
  const [state, setState] = useState<DialogState<T>>({ open: false })

  return {
    ...state,
    openNew: () => setState({ open: true }),
    openEdit: (item: T) => setState({ open: true, item }),
    onOpenChange: (open: boolean) => setState((prev) => ({ ...prev, open })),
  }
}

const mono = (value: string) => <span className="font-mono">{value}</span>

const brandColumns: Column<BrandRow>[] = [
  { header: 'Name', cell: ({ name }) => name, className: 'font-medium' },
  { header: 'Slug', cell: ({ slug }) => mono(slug) },
]

const deviceColumns: Column<DeviceRow>[] = [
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

const variantColumns: Column<VariantRow>[] = [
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

const romColumns: Column<RomRow>[] = [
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
            onEdit={brandDialog.openEdit}
          />
        </TabsContent>
        <TabsContent value="devices">
          <SubmissionsTable
            rows={devices}
            columns={deviceColumns}
            itemLabel="device"
            emptyMessage="You haven't submitted any devices yet."
            onNew={deviceDialog.openNew}
            onEdit={deviceDialog.openEdit}
          />
        </TabsContent>
        <TabsContent value="variants">
          <SubmissionsTable
            rows={variants}
            columns={variantColumns}
            itemLabel="variant"
            emptyMessage="You haven't submitted variants for approved devices yet."
            onNew={variantDialog.openNew}
            onEdit={variantDialog.openEdit}
          />
        </TabsContent>
        <TabsContent value="roms">
          <SubmissionsTable
            rows={roms}
            columns={romColumns}
            itemLabel="ROM"
            emptyMessage="You haven't submitted any ROMs yet."
            onNew={romDialog.openNew}
            onEdit={romDialog.openEdit}
          />
        </TabsContent>
      </Tabs>
      <BrandDialog
        open={brandDialog.open}
        onOpenChange={brandDialog.onOpenChange}
        brand={brandDialog.item}
        canReview={canReview}
      />
      <DeviceDialog
        open={deviceDialog.open}
        onOpenChange={deviceDialog.onOpenChange}
        device={deviceDialog.item}
        brandOptions={brandOptions}
        canReview={canReview}
      />
      <VariantDialog
        open={variantDialog.open}
        onOpenChange={variantDialog.onOpenChange}
        variant={variantDialog.item}
        deviceOptions={deviceOptions}
        canReview={canReview}
      />
      <RomDialog
        open={romDialog.open}
        onOpenChange={romDialog.onOpenChange}
        rom={romDialog.item}
        canReview={canReview}
      />
    </>
  )
}

export { PageContent }
