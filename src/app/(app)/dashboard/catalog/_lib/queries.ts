import { db } from '@/db'

const submitter = { columns: { name: true, username: true } } as const

// catálogo aprovado inteiro, de qualquer autor, mais as opções dos selects
const getCatalog = async () => {
  const [brands, devices, variants, roms] = await Promise.all([
    db.query.brands.findMany({
      where: { approvalStatus: 'approved' },
      orderBy: { name: 'asc' },
      with: { submitter },
    }),
    db.query.devices.findMany({
      where: { approvalStatus: 'approved' },
      orderBy: { marketName: 'asc' },
      with: { submitter, brand: { columns: { name: true } } },
    }),
    db.query.deviceVariants.findMany({
      where: { approvalStatus: 'approved' },
      orderBy: { model: 'asc' },
      with: {
        submitter,
        device: { columns: { marketName: true, codename: true } },
      },
    }),
    db.query.roms.findMany({
      where: { approvalStatus: 'approved' },
      orderBy: { name: 'asc' },
      with: { submitter },
    }),
  ])

  // os selects dos dialogs só oferecem itens aprovados
  const brandOptions = brands.map(({ id, name, approvalStatus }) => ({
    id,
    name,
    approvalStatus,
  }))
  const deviceOptions = devices.map(({ id, marketName, codename }) => ({
    id,
    marketName,
    codename,
  }))

  return { brands, devices, variants, roms, brandOptions, deviceOptions }
}

type Catalog = Awaited<ReturnType<typeof getCatalog>>
type CatalogBrand = Catalog['brands'][number]
type CatalogDevice = Catalog['devices'][number]
type CatalogVariant = Catalog['variants'][number]
type CatalogRom = Catalog['roms'][number]

export {
  type Catalog,
  type CatalogBrand,
  type CatalogDevice,
  type CatalogRom,
  type CatalogVariant,
  getCatalog,
}
