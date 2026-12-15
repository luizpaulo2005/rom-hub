import { db } from '@/db'

// pedidos do próprio usuário, os mais novos primeiro
const getRequests = async (userId: string) =>
  db.query.deviceRequests.findMany({
    where: { userId },
    orderBy: { id: 'desc' },
    columns: {
      id: true,
      model: true,
      codename: true,
      message: true,
      status: true,
      response: true,
      createdAt: true,
    },
    with: {
      device: {
        columns: { marketName: true, codename: true, approvalStatus: true },
      },
    },
  })

type RequestRow = Awaited<ReturnType<typeof getRequests>>[number]

export { getRequests, type RequestRow }
