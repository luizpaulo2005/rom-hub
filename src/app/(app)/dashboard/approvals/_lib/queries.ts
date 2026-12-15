import { db } from '@/db'

const submitter = { columns: { name: true, username: true } } as const

// itens pending de todos os usuários, do mais antigo para o mais novo
const getQueue = async () => {
  const [
    brands,
    devices,
    variants,
    roms,
    requests,
    maintainerRequests,
    deviceOptions,
  ] = await Promise.all([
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
    db.query.deviceRequests.findMany({
      where: { status: 'pending' },
      orderBy: { createdAt: 'asc' },
      with: { submitter },
    }),
    // a idade da conta ajuda o admin a decidir
    db.query.maintainerRequests.findMany({
      where: { status: 'pending' },
      orderBy: { createdAt: 'asc' },
      with: {
        submitter: {
          columns: { name: true, username: true, createdAt: true },
        },
      },
    }),
    // devices que podem ser ligados a um pedido aceito
    db.query.devices.findMany({
      where: { approvalStatus: 'approved' },
      orderBy: { marketName: 'asc' },
      columns: { id: true, marketName: true, codename: true },
    }),
  ])

  return {
    brands,
    devices,
    variants,
    roms,
    requests,
    maintainerRequests,
    deviceOptions,
  }
}

type Queue = Awaited<ReturnType<typeof getQueue>>
type QueueBrand = Queue['brands'][number]
type QueueDevice = Queue['devices'][number]
type QueueVariant = Queue['variants'][number]
type QueueRom = Queue['roms'][number]
type QueueRequest = Queue['requests'][number]
type QueueMaintainerRequest = Queue['maintainerRequests'][number]
type DeviceOption = Queue['deviceOptions'][number]

export {
  type DeviceOption,
  getQueue,
  type Queue,
  type QueueBrand,
  type QueueDevice,
  type QueueMaintainerRequest,
  type QueueRequest,
  type QueueRom,
  type QueueVariant,
}
