import { db } from '@/db'

const releaseWith = {
  columns: { versionTag: true, status: true },
  with: {
    project: { columns: { name: true, slug: true, visibility: true } },
  },
} as const

const bugWith = {
  columns: { title: true },
  with: { fixedIn: { columns: { versionTag: true, status: true } } },
} as const

// pedidos do próprio usuário, os mais novos primeiro
// e os bug reports que ele enviou, com o resultado da triagem
// mais os bugs que o dono criou de comentários dele ("Track as bug"), que
// entram na mesma lista como aceitos
const getRequests = async (userId: string) => {
  const [requests, sentReports, trackedBugs, maintainerRequests] =
    await Promise.all([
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
      }),
      db.query.bugReports.findMany({
        where: { reporterId: userId },
        columns: {
          id: true,
          title: true,
          status: true,
          rejectionReason: true,
          createdAt: true,
        },
        with: { release: releaseWith, bug: bugWith },
      }),
      db.query.bugs.findMany({
        where: { sourceComment: { authorId: userId } },
        columns: { id: true, title: true, createdAt: true },
        with: {
          fixedIn: bugWith.with.fixedIn,
          sourceComment: {
            columns: { id: true },
            with: { release: releaseWith },
          },
        },
      }),
      db.query.maintainerRequests.findMany({
        where: { userId },
        orderBy: { id: 'desc' },
        columns: {
          id: true,
          message: true,
          status: true,
          response: true,
          createdAt: true,
        },
      }),
    ])

  const reports = [
    ...sentReports.map((report) => ({ ...report, fromComment: false })),
    ...trackedBugs.flatMap(
      ({ id, title, createdAt, fixedIn, sourceComment }) =>
        sourceComment?.release
          ? [
              {
                id,
                title,
                status: 'accepted' as const,
                rejectionReason: null,
                createdAt,
                fromComment: true,
                release: sourceComment.release,
                bug: { title, fixedIn },
              },
            ]
          : [],
    ),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

  return { requests, reports, maintainerRequests }
}

type Requests = Awaited<ReturnType<typeof getRequests>>
type RequestRow = Requests['requests'][number]
type SentReportRow = Requests['reports'][number]
type MaintainerRequestRow = Requests['maintainerRequests'][number]

export {
  getRequests,
  type MaintainerRequestRow,
  type RequestRow,
  type Requests,
  type SentReportRow,
}
