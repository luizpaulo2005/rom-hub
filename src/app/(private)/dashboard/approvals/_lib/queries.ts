import { db } from '@/db'

const submitter = { columns: { name: true, username: true } } as const

// itens pending de todos os usuários, do mais antigo para o mais novo
const getQueue = async () => {
  const [brands, devices, variants, roms] = await Promise.all([
    db.query.brands.findMany({
      where: { approvalStatus: 'pending' },
      orderBy: { createdAt: 'asc' },
      with: { submitter },
    }),
    db.query.devices.findMany({
      where: { approvalStatus: 'pending' },
      orderBy: { createdAt: 'asc' },
      with: {
        submitter,
        brand: { columns: { name: true, approvalStatus: true } },
        variants: {
          columns: { id: true, model: true, region: true, notes: true },
          orderBy: { createdAt: 'asc' },
        },
      },
    }),
    // variantes avulsas; as de devices pending são revisadas com o device
    db.query.deviceVariants.findMany({
      where: {
        approvalStatus: 'pending',
        device: { approvalStatus: 'approved' },
      },
      orderBy: { createdAt: 'asc' },
      with: {
        submitter,
        device: { columns: { marketName: true, codename: true } },
      },
    }),
    db.query.roms.findMany({
      where: { approvalStatus: 'pending' },
      orderBy: { createdAt: 'asc' },
      with: { submitter },
    }),
  ])

  return { brands, devices, variants, roms }
}

type Queue = Awaited<ReturnType<typeof getQueue>>
type QueueBrand = Queue['brands'][number]
type QueueDevice = Queue['devices'][number]
type QueueVariant = Queue['variants'][number]
type QueueRom = Queue['roms'][number]

export {
  getQueue,
  type Queue,
  type QueueBrand,
  type QueueDevice,
  type QueueRom,
  type QueueVariant,
}
