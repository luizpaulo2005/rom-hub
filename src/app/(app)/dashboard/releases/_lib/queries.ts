import { db } from '@/db'

// releases dos projects do próprio usuário; as opções de project trazem as
// variantes aprovadas do device, que viram os checkboxes do formulário
const getReleases = async (userId: string) => {
  const [releases, projectOptions] = await Promise.all([
    db.query.releases.findMany({
      where: { project: { ownerId: userId } },
      orderBy: { buildDate: 'desc', createdAt: 'desc' },
      with: {
        project: { columns: { name: true } },
        variants: { columns: { id: true } },
        files: {
          columns: {
            name: true,
            url: true,
            mirrorUrl: true,
            sha256: true,
            size: true,
          },
          orderBy: { id: 'asc' },
        },
        checks: {
          columns: { item: true, status: true, notes: true },
          orderBy: { id: 'asc' },
        },
      },
    }),
    db.query.projects.findMany({
      where: { ownerId: userId },
      columns: { id: true, name: true },
      orderBy: { name: 'asc' },
      with: {
        device: {
          columns: { marketName: true, codename: true },
          with: {
            variants: {
              where: { approvalStatus: 'approved' },
              columns: { id: true, model: true, region: true },
              orderBy: { model: 'asc' },
            },
          },
        },
      },
    }),
  ])

  return { releases, projectOptions }
}

type Releases = Awaited<ReturnType<typeof getReleases>>
type ReleaseRow = Releases['releases'][number]
type ProjectOption = Releases['projectOptions'][number]

export { getReleases, type ProjectOption, type ReleaseRow, type Releases }
