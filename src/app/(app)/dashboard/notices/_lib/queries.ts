import { db } from '@/db'
import { noticeState } from '@/lib/notices'

// todos os avisos, os mais recentes primeiro, com o estado calculado agora
const getNotices = async () => {
  const rows = await db.query.notices.findMany({
    orderBy: { startsAt: 'desc' },
    columns: {
      id: true,
      title: true,
      body: true,
      severity: true,
      startsAt: true,
      endsAt: true,
      pinned: true,
    },
  })

  const now = new Date()

  return rows.map((notice) => ({ ...notice, state: noticeState(notice, now) }))
}

type NoticeRow = Awaited<ReturnType<typeof getNotices>>[number]

export { getNotices, type NoticeRow }
