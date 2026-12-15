import {
  ArrowRight,
  MessageSquare,
  Package,
  RefreshCw,
  Rocket,
} from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { ProjectStatusBadge } from '@/components/status-badges'
import { Badge } from '@/components/ui/badge'
import type { ActivityType } from '@/db/schema'
import { formatDateTime, formatRelative } from '@/lib/date'
import { channelLabels } from '@/lib/labels'
import { submitterLabel } from '@/lib/submitter-label'

import type { FeedActivity } from '../_lib/feed'

const icons: Record<ActivityType, typeof Package> = {
  project_published: Package,
  release_published: Rocket,
  project_status_changed: RefreshCw,
}

const linkClass = 'font-medium underline-offset-4 hover:underline'

// card de detalhe abaixo da frase, no estilo do feed do GitHub
const DetailCard = ({ children }: { children: ReactNode }) => (
  <div className="ring-foreground/10 mt-2 flex flex-col gap-1 rounded-xl p-4 ring-1">
    {children}
  </div>
)

const FeedItem = ({ activity }: { activity: FeedActivity }) => {
  const { type, data, createdAt, actor, project, release, commentCount } =
    activity
  const Icon = icons[type]
  const actorName = submitterLabel(actor)
  const projectHref = `/projects/${project.slug}`
  const deviceLine = `${project.rom.name} for ${project.device.marketName} (${project.device.codename})`

  const projectLink = (
    <Link href={projectHref} className={linkClass}>
      {project.name}
    </Link>
  )

  // página do evento: a da release ou a do project
  const threadHref = release
    ? `${projectHref}/${encodeURIComponent(release.versionTag)}`
    : projectHref

  let sentence: ReactNode
  let detail: ReactNode = null

  if (type === 'release_published' && release) {
    sentence = (
      <>
        <span className="font-medium">{actorName}</span> released a new build of{' '}
        {projectLink}
      </>
    )
    detail = (
      <DetailCard>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={threadHref} className={`${linkClass} font-mono`}>
            {release.versionTag}
          </Link>
          <Badge variant={release.channel === 'beta' ? 'secondary' : 'outline'}>
            {channelLabels[release.channel]}
          </Badge>
        </div>
        <span className="text-muted-foreground text-sm">
          Android {release.androidVersion} · {deviceLine}
        </span>
      </DetailCard>
    )
  } else if (type === 'project_status_changed' && data) {
    sentence = <>{projectLink} changed status</>
    detail = (
      <div className="mt-2 flex items-center gap-2">
        <ProjectStatusBadge status={data.from} />
        <ArrowRight className="text-muted-foreground size-3.5" />
        <ProjectStatusBadge status={data.to} />
      </div>
    )
  } else {
    sentence = (
      <>
        <span className="font-medium">{actorName}</span> published a new project
      </>
    )
    detail = (
      <DetailCard>
        {projectLink}
        <span className="text-muted-foreground text-sm">{deviceLine}</span>
      </DetailCard>
    )
  }

  return (
    <li className="flex gap-3">
      <div className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-full">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 flex-1 pt-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
          <p>{sentence}</p>
          <time
            dateTime={createdAt.toISOString()}
            title={formatDateTime(createdAt)}
            className="text-muted-foreground text-xs"
          >
            {formatRelative(createdAt)}
          </time>
        </div>
        {detail}
        <Link
          href={`${threadHref}#comments`}
          className="text-muted-foreground hover:text-foreground mt-2 inline-flex items-center gap-1.5 text-xs"
        >
          <MessageSquare className="size-3.5" />
          {commentCount === 1 ? '1 comment' : `${commentCount} comments`}
        </Link>
      </div>
    </li>
  )
}

export { FeedItem }
