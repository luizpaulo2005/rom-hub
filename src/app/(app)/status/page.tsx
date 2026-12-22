import { cn } from 'cn'
import { CircleAlert, CircleCheck, Pin } from 'lucide-react'
import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Suspense } from 'react'

import { EmptyState } from '@/components/empty-state'
import { MarkdownContent } from '@/components/markdown'
import { PageHeader } from '@/components/page-header'
import { PageLoader } from '@/components/page-loader'
import { Section } from '@/components/section'
import { NoticeSeverityBadge } from '@/components/status-badges'
import { Badge } from '@/components/ui/badge'
import { formatDateTime, formatRelative } from '@/lib/date'
import { site } from '@/lib/site'
import { type Check, getSystemStatus } from '@/lib/status'

import packageJson from '../../../../package.json'
import { Changelog } from './_components/changelog'
import { getStatusNotices, type StatusNotice } from './_lib/queries'

const metadata: Metadata = {
  title: 'Status',
  description: `Current state of ${site.name}, its notices and changelog.`,
}

type Component = {
  name: string
  description: string
  check: Check
}

const ComponentRow = ({ name, description, check }: Component) => (
  <li className="flex items-center justify-between gap-4 p-4">
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="text-sm font-medium">{name}</span>
      <span className="text-muted-foreground text-xs">{description}</span>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      {check.latencyMs !== undefined && (
        <span className="text-muted-foreground font-mono text-xs">
          {check.latencyMs} ms
        </span>
      )}
      <Badge variant={check.ok ? 'default' : 'destructive'}>
        {check.ok ? 'Operational' : 'Down'}
      </Badge>
    </div>
  </li>
)

const NoticeCard = ({ notice }: { notice: StatusNotice }) => {
  const { title, body, severity, startsAt, endsAt, pinned } = notice

  return (
    <li className="ring-foreground/10 flex flex-col gap-2 rounded-xl p-4 ring-1">
      <div className="flex flex-wrap items-center gap-2">
        <NoticeSeverityBadge severity={severity} />
        {pinned && (
          <Pin aria-label="Pinned" className="text-muted-foreground size-3.5" />
        )}
        <span className="text-sm font-medium">{title}</span>
      </div>
      {body && <MarkdownContent>{body}</MarkdownContent>}
      <p className="text-muted-foreground text-xs">
        {formatDateTime(startsAt)}
        {endsAt && ` – ${formatDateTime(endsAt)}`}
      </p>
    </li>
  )
}

const NoticeList = ({ notices }: { notices: StatusNotice[] }) => (
  <ul className="flex flex-col gap-3">
    {notices.map((notice) => (
      <NoticeCard key={notice.id} notice={notice} />
    ))}
  </ul>
)

const StatusView = async () => {
  await connection()

  const now = new Date()
  const [{ database, tunnel, checkedAt }, notices] = await Promise.all([
    getSystemStatus(),
    getStatusNotices(now),
  ])

  // a Web está no ar se esta página respondeu
  const components: Component[] = [
    {
      name: 'Web',
      description: 'The site and its pages.',
      check: { ok: true },
    },
    {
      name: 'Database',
      description: 'Catalog, projects, releases and accounts.',
      check: database,
    },
    ...(tunnel
      ? [
          {
            name: 'Cloudflare Tunnel',
            description: 'Connection between the server and the internet.',
            check: tunnel,
          },
        ]
      : []),
  ]

  const allOk = components.every(({ check }) => check.ok)
  const OverallIcon = allOk ? CircleCheck : CircleAlert

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <div
          className={cn(
            'flex items-center gap-3 rounded-xl p-4 text-sm font-medium ring-1',
            allOk
              ? 'ring-foreground/10'
              : 'bg-destructive/10 text-destructive ring-destructive/30',
          )}
        >
          <OverallIcon className="size-5 shrink-0" />
          {allOk ? 'All systems operational' : 'Some systems are down'}
        </div>
        <ul className="ring-foreground/10 divide-y rounded-xl ring-1">
          {components.map((component) => (
            <ComponentRow key={component.name} {...component} />
          ))}
        </ul>
        <p className="text-muted-foreground flex flex-wrap justify-between gap-2 text-xs">
          <span>
            Checked{' '}
            <time
              dateTime={checkedAt.toISOString()}
              title={formatDateTime(checkedAt)}
            >
              {formatRelative(checkedAt)}
            </time>
            , refreshed every 30 seconds.
          </span>
          <a
            href={`${site.repositoryUrl}/releases/tag/v${packageJson.version}`}
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground font-mono transition-colors"
          >
            v{packageJson.version}
          </a>
        </p>
      </div>
      <Section title="Notices" description="Announcements from the admins.">
        {notices.active.length > 0 ? (
          <NoticeList notices={notices.active} />
        ) : (
          <EmptyState>No active notices.</EmptyState>
        )}
      </Section>
      {notices.upcoming.length > 0 && (
        <Section title="Upcoming" description="Scheduled notices.">
          <NoticeList notices={notices.upcoming} />
        </Section>
      )}
    </div>
  )
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <PageHeader
        title="Status"
        description={`Current state of ${site.name}.`}
      />
      <div className="flex flex-col gap-10">
        <Suspense fallback={<PageLoader />}>
          <StatusView />
        </Suspense>
        {/* fora do Suspense: é estático, não espera o banco */}
        <Changelog />
      </div>
    </div>
  )
}

export { metadata, Page as default }
