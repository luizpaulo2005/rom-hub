import type { NoticeSeverity } from '@/db/schema'

type NoticeState = 'scheduled' | 'active' | 'ended'

type NoticeWindow = { startsAt: Date; endsAt: Date | null }

// ativo = já começou e ainda não terminou (sem endsAt, até ser encerrado)
const noticeState = (
  { startsAt, endsAt }: NoticeWindow,
  now: Date,
): NoticeState => {
  if (startsAt > now) return 'scheduled'
  if (endsAt && endsAt <= now) return 'ended'

  return 'active'
}

// o mesmo filtro, no where do RQB
const activeNotice = (now: Date) => ({
  startsAt: { lte: now },
  OR: [{ endsAt: { isNull: true as const } }, { endsAt: { gt: now } }],
})

// regra 8: só estes viram banner em todas as páginas
const bannerSeverities: NoticeSeverity[] = ['warning', 'critical']

export {
  activeNotice,
  bannerSeverities,
  noticeState,
  type NoticeState,
}
