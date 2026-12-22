import { cache } from 'react'

import { db } from '@/db'
import { publicProject } from '@/lib/public'

// ponytail: traz os ids só para contar projects; trocar por count agregado
// se alguma ROM passar de centenas de projects
const getRoms = () =>
  db.query.roms.findMany({
    where: { approvalStatus: 'approved' },
    columns: { name: true, slug: true, status: true },
    orderBy: { name: 'asc' },
    with: { projects: { where: publicProject, columns: { id: true } } },
  })

// cache do React: generateMetadata e a página fazem uma query só
const getRom = cache((slug: string) =>
  db.query.roms.findFirst({
    where: { slug, approvalStatus: 'approved' },
    columns: { name: true, website: true, sourceRepo: true, status: true },
    with: {
      projects: {
        where: publicProject,
        columns: { slug: true, name: true, status: true, distribution: true },
        orderBy: { name: 'asc' },
        with: { device: { columns: { marketName: true, codename: true } } },
      },
    },
  }),
)

export { getRom, getRoms }
