import { db } from '@/db'

// bugs dos projects do próprio usuário; as opções de project trazem as
// releases, para os selects de found in e fixed in
const getBugs = async (userId: string) => {
  const [bugs, projectOptions] = await Promise.all([
    db.query.bugs.findMany({
      where: { project: { ownerId: userId } },
      orderBy: { createdAt: 'desc' },
      with: {
        project: { columns: { name: true } },
        foundIn: { columns: { versionTag: true } },
        fixedIn: { columns: { versionTag: true } },
      },
    }),
    db.query.projects.findMany({
      where: { ownerId: userId },
      columns: { id: true, name: true },
      orderBy: { name: 'asc' },
      with: {
        releases: {
          columns: { id: true, versionTag: true },
          orderBy: { buildDate: 'desc', createdAt: 'desc' },
        },
      },
    }),
  ])

  return { bugs, projectOptions }
}

type Bugs = Awaited<ReturnType<typeof getBugs>>
type BugRow = Bugs['bugs'][number]
type ProjectOption = Bugs['projectOptions'][number]

export { type BugRow, type Bugs, getBugs, type ProjectOption }
