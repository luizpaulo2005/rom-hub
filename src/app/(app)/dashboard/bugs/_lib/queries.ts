import { db } from '@/db'
import { bugOriginWith } from '@/lib/bug-origin'

// bugs dos projects do próprio usuário; as opções de project trazem as
// releases, para os selects de found in e fixed in
// reports: os de releases dos projects dele, pending primeiro (aba Reports)
const getBugs = async (userId: string) => {
  const [bugs, projectOptions, reports] = await Promise.all([
    db.query.bugs.findMany({
      where: { project: { ownerId: userId } },
      orderBy: { createdAt: 'desc' },
      with: {
        project: { columns: { name: true } },
        foundIn: { columns: { versionTag: true } },
        fixedIn: { columns: { versionTag: true } },
        ...bugOriginWith,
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
    db.query.bugReports.findMany({
      where: { release: { project: { ownerId: userId } } },
      orderBy: { id: 'desc' },
      columns: {
        id: true,
        title: true,
        description: true,
        status: true,
        rejectionReason: true,
        createdAt: true,
      },
      with: {
        reporter: { columns: { name: true, username: true } },
        release: {
          columns: { id: true, versionTag: true },
          with: { project: { columns: { id: true, name: true, slug: true } } },
        },
        variant: { columns: { model: true, region: true } },
        bug: { columns: { title: true } },
      },
    }),
  ])

  // sort é estável: dentro de cada grupo segue a ordem do id (mais novo antes)
  reports.sort(
    (a, b) => Number(b.status === 'pending') - Number(a.status === 'pending'),
  )

  return { bugs, projectOptions, reports }
}

type Bugs = Awaited<ReturnType<typeof getBugs>>
type BugRow = Bugs['bugs'][number]
type ProjectOption = Bugs['projectOptions'][number]
type ReportRow = Bugs['reports'][number]

export { type BugRow, type Bugs, getBugs, type ProjectOption, type ReportRow }
