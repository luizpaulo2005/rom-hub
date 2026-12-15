import { db } from '@/db'

// projects do próprio usuário, mais as opções dos selects do formulário
const getProjects = async (userId: string) => {
  const [projects, deviceOptions, romOptions] = await Promise.all([
    db.query.projects.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: 'desc' },
      with: {
        device: { columns: { marketName: true, codename: true } },
        rom: { columns: { name: true } },
        // ponytail: traz os ids só para contar; trocar por count agregado se
        // algum project passar de centenas de releases
        releases: { columns: { id: true } },
      },
    }),
    // ponytail: lista todos os devices e ROMs aprovados num select; trocar por
    // combobox com busca quando o catálogo crescer
    db.query.devices.findMany({
      where: { approvalStatus: 'approved' },
      columns: { id: true, marketName: true, codename: true },
      orderBy: { marketName: 'asc' },
    }),
    db.query.roms.findMany({
      where: { approvalStatus: 'approved' },
      columns: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ])

  return { projects, deviceOptions, romOptions }
}

type Projects = Awaited<ReturnType<typeof getProjects>>
type ProjectRow = Projects['projects'][number]
type DeviceOption = Projects['deviceOptions'][number]
type RomOption = Projects['romOptions'][number]

export {
  type DeviceOption,
  getProjects,
  type ProjectRow,
  type Projects,
  type RomOption,
}
