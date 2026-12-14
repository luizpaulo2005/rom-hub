import { db } from '@/db'

// envios do próprio usuário, mais as opções dos selects dos formulários
const getSubmissions = async (userId: string, canReview: boolean) => {
  const [brands, devices, variants, roms, brandOptions, deviceOptions] =
    await Promise.all([
      db.query.brands.findMany({
        where: { submittedBy: userId },
        orderBy: { createdAt: 'desc' },
      }),
      db.query.devices.findMany({
        where: { submittedBy: userId },
        orderBy: { createdAt: 'desc' },
        with: {
          brand: { columns: { name: true } },
          variants: {
            columns: { model: true, region: true, notes: true },
            orderBy: { createdAt: 'asc' },
          },
        },
      }),
      // variantes de devices aprovados; as de devices ainda em revisão são
      // editadas no form do próprio device
      db.query.deviceVariants.findMany({
        where: { submittedBy: userId, device: { approvalStatus: 'approved' } },
        orderBy: { createdAt: 'desc' },
        with: {
          device: { columns: { marketName: true, codename: true } },
        },
      }),
      db.query.roms.findMany({
        where: { submittedBy: userId },
        orderBy: { createdAt: 'desc' },
      }),
      // brand aprovada, ou pending do próprio autor (admin aprova na hora, então
      // só pode usar brand aprovada)
      db.query.brands.findMany({
        where: canReview
          ? { approvalStatus: 'approved' }
          : {
              OR: [
                { approvalStatus: 'approved' },
                { approvalStatus: 'pending', submittedBy: userId },
              ],
            },
        columns: { id: true, name: true, approvalStatus: true },
        orderBy: { name: 'asc' },
      }),
      // ponytail: lista todos os devices aprovados num select; trocar por
      // combobox com busca quando o catálogo crescer
      db.query.devices.findMany({
        where: { approvalStatus: 'approved' },
        columns: { id: true, marketName: true, codename: true },
        orderBy: { marketName: 'asc' },
      }),
    ])

  return { brands, devices, variants, roms, brandOptions, deviceOptions }
}

type Submissions = Awaited<ReturnType<typeof getSubmissions>>
type BrandRow = Submissions['brands'][number]
type DeviceRow = Submissions['devices'][number]
type VariantRow = Submissions['variants'][number]
type RomRow = Submissions['roms'][number]
type BrandOption = Submissions['brandOptions'][number]
type DeviceOption = Submissions['deviceOptions'][number]

export {
  type BrandOption,
  type BrandRow,
  type DeviceOption,
  type DeviceRow,
  getSubmissions,
  type RomRow,
  type Submissions,
  type VariantRow,
}
