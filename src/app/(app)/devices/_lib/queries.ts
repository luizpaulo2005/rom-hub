import { cache } from 'react'

import { db } from '@/db'
import { publicProject, supportingProject } from '@/lib/public'

// ponytail: lista todos os devices aprovados de uma vez; paginar ou buscar
// quando o catálogo crescer
const getDevices = () =>
  db.query.devices.findMany({
    where: { approvalStatus: 'approved' },
    columns: { codename: true, marketName: true },
    orderBy: { marketName: 'asc' },
    with: {
      brand: { columns: { name: true } },
      projects: { where: supportingProject, columns: { id: true } },
    },
  })

// cache do React: generateMetadata e a página fazem uma query só
const getDevice = cache((codename: string) =>
  db.query.devices.findFirst({
    where: { codename, approvalStatus: 'approved' },
    with: {
      brand: { columns: { name: true, slug: true } },
      variants: {
        where: { approvalStatus: 'approved' },
        columns: { id: true, model: true, region: true, notes: true },
        orderBy: { model: 'asc' },
      },
      projects: {
        where: publicProject,
        columns: { slug: true, name: true, status: true, distribution: true },
        orderBy: { name: 'asc' },
        with: { rom: { columns: { name: true } } },
      },
    },
  }),
)

type DeviceDetails = NonNullable<Awaited<ReturnType<typeof getDevice>>>

export { type DeviceDetails, getDevice, getDevices }
