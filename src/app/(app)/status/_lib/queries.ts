import { db } from '@/db'
import { activeNotice } from '@/lib/notices'

const noticeColumns = {
  id: true,
  title: true,
  body: true,
  severity: true,
  startsAt: true,
  endsAt: true,
  pinned: true,
} as const

// ativos (fixados primeiro, depois os mais novos) e agendados (o próximo
// primeiro), para o /status
const getStatusNotices = async (now: Date) => {
  const [active, upcoming] = await Promise.all([
    db.query.notices.findMany({
      where: activeNotice(now),
      columns: noticeColumns,
      orderBy: { pinned: 'desc', startsAt: 'desc' },
    }),
    db.query.notices.findMany({
      where: { startsAt: { gt: now } },
      columns: noticeColumns,
      orderBy: { startsAt: 'asc' },
    }),
  ])

  return { active, upcoming }
}

type StatusNotice = Awaited<
  ReturnType<typeof getStatusNotices>
>['active'][number]

export { getStatusNotices, type StatusNotice }
