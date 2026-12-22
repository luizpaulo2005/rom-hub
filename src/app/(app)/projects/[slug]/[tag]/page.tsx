import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { getSession } from '@/auth/permission'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { EmptyState } from '@/components/empty-state'
import { MarkdownContent } from '@/components/markdown'
import { PageHeader } from '@/components/page-header'
import { PageLoader } from '@/components/page-loader'
import { Section } from '@/components/section'
import {
  CheckStatusBadge,
  ProjectDistributionBadge,
} from '@/components/status-badges'
import { Badge } from '@/components/ui/badge'
import { formatDay } from '@/lib/date'
import { channelLabels } from '@/lib/labels'
import { bugsInRelease } from '@/lib/release-bugs'

import { DiscontinuedNotice } from '../../_components/discontinued-notice'
import { Discussion } from '../../_components/discussion'
import {
  countReleaseViews,
  getOwnerReleases,
  getRelease,
  type ReleaseDetails,
} from '../../_lib/queries'
import { RecordView } from './_components/record-view'
import { BugList } from './_components/release-bugs'
import { ReleaseFiles } from './_components/release-files'
import { ReportBug } from './_components/report-bug'

type Check = ReleaseDetails['checks'][number] & { id: string }

const checkColumns: DataTableColumn<Check>[] = [
  { header: 'Item', cell: ({ item }) => item, className: 'font-medium' },
  {
    header: 'Status',
    cell: ({ status }) => <CheckStatusBadge status={status} />,
  },
  {
    header: 'Notes',
    cell: ({ notes }) => notes ?? '—',
    className: 'text-muted-foreground whitespace-normal',
  },
]

type ReleaseParams = Pick<PageProps<'/projects/[slug]/[tag]'>, 'params'>

const loadRelease = async ({ params }: ReleaseParams) => {
  const { slug, tag } = await params

  return getRelease(slug, tag)
}

const generateMetadata = async ({
  params,
}: ReleaseParams): Promise<Metadata> => {
  const release = await loadRelease({ params })

  return {
    title: release
      ? `${release.project.name} ${release.versionTag}`
      : 'Release not found',
  }
}

const ReleaseView = async ({ params }: ReleaseParams) => {
  const release = await loadRelease({ params })

  if (!release) notFound()

  const { project } = release
  const bugs = bugsInRelease(release, project.bugs)

  // o dono marca bugs abertos como corrigidos direto daqui
  const session = await getSession()
  const ownerReleases =
    session?.user.id === project.ownerId
      ? await getOwnerReleases(project.id)
      : null

  const views = await countReleaseViews(release.id)

  // o DataTable usa id como key; o item é único dentro da release
  const checks = release.checks.map((check) => ({ ...check, id: check.item }))

  const facts = [
    { label: 'Android', value: release.androidVersion },
    { label: 'Build date', value: formatDay(release.buildDate) },
    {
      label: 'Security patch',
      value: release.securityPatch && formatDay(release.securityPatch),
    },
    { label: 'Device', value: project.device.codename, mono: true },
    { label: 'Views', value: views.toLocaleString('en-US') },
  ]

  return (
    <>
      <RecordView releaseId={release.id} />
      {project.status === 'discontinued' && <DiscontinuedNotice />}
      <PageHeader
        title={<span className="font-mono">{release.versionTag}</span>}
        aside={
          <>
            <ProjectDistributionBadge distribution={project.distribution} />
            <Badge
              variant={release.channel === 'beta' ? 'secondary' : 'outline'}
            >
              {channelLabels[release.channel]}
            </Badge>
          </>
        }
        description={
          <Link
            href={`/projects/${project.slug}`}
            className="text-foreground underline-offset-4 hover:underline"
          >
            {project.name}
          </Link>
        }
      />
      <div className="flex flex-col gap-10">
        <dl className="ring-foreground/10 grid gap-4 rounded-xl p-4 ring-1 sm:grid-cols-5">
          {facts.map(({ label, value, mono }) => (
            <div key={label} className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">{label}</dt>
              <dd
                className={mono ? 'font-mono text-sm' : 'text-sm font-medium'}
              >
                {value ?? '—'}
              </dd>
            </div>
          ))}
        </dl>
        <Section title="Downloads">
          <ReleaseFiles files={release.files} />
        </Section>
        <Section title="Changelog">
          {release.changelog ? (
            <div className="ring-foreground/10 rounded-xl p-4 ring-1">
              <MarkdownContent>{release.changelog}</MarkdownContent>
            </div>
          ) : (
            <EmptyState>No changelog for this release.</EmptyState>
          )}
        </Section>
        <Section
          title="Supported variants"
          description="Model numbers this build was made for."
        >
          {release.variants.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {release.variants.map(({ model, region }) => (
                <Badge key={model} variant="outline">
                  <span className="font-mono">{model}</span>
                  {region && (
                    <span className="text-muted-foreground">{region}</span>
                  )}
                </Badge>
              ))}
            </div>
          ) : (
            <EmptyState>No variants listed for this release.</EmptyState>
          )}
        </Section>
        <Section title="Checks" description="What works in this build.">
          <DataTable
            rows={checks}
            columns={checkColumns}
            emptyMessage="No checks listed for this release."
          />
        </Section>
        <Section
          title="Known bugs"
          description="Found in this release or before, not fixed yet."
          action={
            <ReportBug releaseId={release.id} variants={release.variants} />
          }
        >
          <BugList
            bugs={bugs.open}
            emptyMessage="No known bugs in this release."
            showFixedIn
            fix={
              ownerReleases
                ? { releases: ownerReleases, currentReleaseId: release.id }
                : undefined
            }
          />
        </Section>
        {bugs.fixed.length > 0 && (
          <Section title="Fixed in this release">
            <BugList bugs={bugs.fixed} emptyMessage="" />
          </Section>
        )}
        <Suspense fallback={<PageLoader />}>
          <Discussion
            projectId={project.id}
            releaseId={release.id}
            ownerId={project.ownerId}
            description="Questions and feedback about this build."
          />
        </Suspense>
      </div>
    </>
  )
}

const Page = ({ params }: PageProps<'/projects/[slug]/[tag]'>) => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <Suspense fallback={<PageLoader />}>
        <ReleaseView params={params} />
      </Suspense>
    </div>
  )
}

export { generateMetadata, Page as default }
