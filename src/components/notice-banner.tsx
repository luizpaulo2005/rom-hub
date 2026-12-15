import { cn } from 'cn'
import { OctagonAlert, TriangleAlert } from 'lucide-react'
import Link from 'next/link'
import { connection } from 'next/server'

import { MarkdownContent } from '@/components/markdown'
import { db } from '@/db'
import { activeNotice, bannerSeverities } from '@/lib/notices'

// regra 8: warning e critical ativos, critical primeiro. Fica no layout,
// dentro de <Suspense>: o "agora" é lido a cada requisição
const NoticeBanner = async () => {
  await connection()

  const now = new Date()

  const notices = await db.query.notices.findMany({
    where: { ...activeNotice(now), severity: { in: bannerSeverities } },
    columns: { id: true, title: true, body: true, severity: true },
    orderBy: { startsAt: 'desc' },
  })

  if (notices.length === 0) return null

  notices.sort(
    (a, b) =>
      Number(b.severity === 'critical') - Number(a.severity === 'critical'),
  )

  return (
    <div
      role="region"
      aria-label="Site notices"
      className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 pt-6"
    >
      {notices.map(({ id, title, body, severity }) => {
        const isCritical = severity === 'critical'
        const Icon = isCritical ? OctagonAlert : TriangleAlert

        return (
          <div
            key={id}
            className={cn(
              'flex gap-3 rounded-xl p-4 text-sm ring-1',
              isCritical
                ? 'bg-destructive/10 text-destructive ring-destructive/30'
                : 'bg-amber-500/10 text-amber-800 ring-amber-500/30 dark:text-amber-300',
            )}
          >
            <Icon className="mt-0.5 size-4 shrink-0" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="font-medium">{title}</p>
              {body && <MarkdownContent>{body}</MarkdownContent>}
            </div>
            <Link
              href="/status"
              className="shrink-0 self-start text-xs font-medium underline-offset-4 hover:underline"
            >
              Status
            </Link>
          </div>
        )
      })}
    </div>
  )
}

export { NoticeBanner }
