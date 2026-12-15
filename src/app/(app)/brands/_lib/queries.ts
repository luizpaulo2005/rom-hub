import { cache } from 'react'

import { db } from '@/db'
import { supportingProject } from '@/lib/public'

// ponytail: traz os ids só para contar devices; trocar por count agregado
// se o catálogo passar de alguns milhares de devices
const getBrands = () =>
  db.query.brands.findMany({
    where: { approvalStatus: 'approved' },
    columns: { name: true, slug: true },
    orderBy: { name: 'asc' },
    with: {
      devices: { where: { approvalStatus: 'approved' }, columns: { id: true } },
    },
  })

// cache do React: generateMetadata e a página fazem uma query só
const getBrand = cache((slug: string) =>
  db.query.brands.findFirst({
    where: { slug, approvalStatus: 'approved' },
    columns: { name: true },
    with: {
      devices: {
        where: { approvalStatus: 'approved' },
        columns: { codename: true, marketName: true },
        orderBy: { marketName: 'asc' },
        with: {
          projects: { where: supportingProject, columns: { id: true } },
        },
      },
    },
  }),
)

export { getBrand, getBrands }
