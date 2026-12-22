import { ExternalLink } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { DataTable, type DataTableColumn } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { PageLoader } from '@/components/page-loader'
import { Section } from '@/components/section'
import {
  ProjectDistributionBadge,
  ProjectStatusBadge,
} from '@/components/status-badges'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { formatDay } from '@/lib/date'
import { channelLabels } from '@/lib/labels'

import { DiscontinuedNotice } from '../_components/discontinued-notice'
import { Discussion } from '../_components/discussion'
import { getProject, type ProjectDetails } from '../_lib/queries'

type Release = ProjectDetails['releases'][number]

const releaseColumns = (
  slug: string,
): DataTableColumn<Release & { id: string }>[] => [
  {
    header: 'Release',
    cell: ({ versionTag }) => (
      <Link
        href={`/projects/${slug}/${encodeURIComponent(versionTag)}`}
        className="font-mono font-medium underline-offset-4 hover:underline"
      >
        {versionTag}
      </Link>
    ),
  },
  { header: 'Android', cell: ({ androidVersion }) => androidVersion },
  {
    header: 'Channel',
    cell: ({ channel }) => (
      <Badge variant={channel === 'beta' ? 'secondary' : 'outline'}>
        {channelLabels[channel]}
      </Badge>
    ),
  },
  {
    header: 'Build date',
    cell: ({ buildDate }) => formatDay(buildDate),
    className: 'text-muted-foreground',
  },
]

const generateMetadata = async ({
  params,
}: PageProps<'/projects/[slug]'>): Promise<Metadata> => {
  const project = await getProject((await params).slug)

  return { title: project?.name ?? 'Project not found' }
}

const ProjectView = async ({
  params,
}: Pick<PageProps<'/projects/[slug]'>, 'params'>) => {
  const project = await getProject((await params).slug)

  if (!project) notFound()

  const { owner, device, rom } = project
  const ownerName = owner.displayUsername ?? owner.username ?? owner.name

  // o DataTable usa id como key; a tag é única dentro do project
  const releases = project.releases.map((release) => ({
    ...release,
    id: release.versionTag,
  }))

  return (
    <>
      {project.status === 'discontinued' && <DiscontinuedNotice />}
      <PageHeader
        title={project.name}
        aside={
          <>
            <ProjectDistributionBadge distribution={project.distribution} />
            <ProjectStatusBadge status={project.status} />
          </>
        }
        description={
          <>
            <Link
              href={`/roms/${rom.slug}`}
              className="text-foreground underline-offset-4 hover:underline"
            >
              {rom.name}
            </Link>
            {' for '}
            <Link
              href={`/devices/${device.codename}`}
              className="text-foreground underline-offset-4 hover:underline"
            >
              {device.marketName}{' '}
              <span className="font-mono">({device.codename})</span>
            </Link>
            {' · maintained by '}
            <span className="text-foreground">{ownerName}</span>
          </>
        }
      />
      <div className="flex flex-col gap-10">
        <Section title="Releases" description="Published builds, newest first.">
          <DataTable
            rows={releases}
            columns={releaseColumns(project.slug)}
            emptyMessage="No published releases yet."
          />
        </Section>
        {project.repos.length > 0 && (
          <Section
            title="Source"
            description="Repositories used to build this project."
          >
            {/* as URLs foram validadas como http(s) no envio */}
            <div className="flex flex-wrap gap-2">
              {project.repos.map(({ label, url }) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  <ExternalLink />
                  {label}
                </a>
              ))}
            </div>
          </Section>
        )}
        <Suspense fallback={<PageLoader />}>
          <Discussion
            projectId={project.id}
            releaseId={null}
            ownerId={project.ownerId}
            description="Questions and feedback about this project."
          />
        </Suspense>
      </div>
    </>
  )
}

const Page = ({ params }: PageProps<'/projects/[slug]'>) => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <Suspense fallback={<PageLoader />}>
        <ProjectView params={params} />
      </Suspense>
    </div>
  )
}

export { generateMetadata, Page as default }
