import { ExternalLink } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { PageLoader } from '@/components/page-loader'
import { ProjectCard } from '@/components/project-card'
import { Section } from '@/components/section'
import { RomStatusBadge } from '@/components/status-badges'
import { buttonVariants } from '@/components/ui/button'

import { getRom } from '../_lib/queries'

const generateMetadata = async ({
  params,
}: PageProps<'/roms/[slug]'>): Promise<Metadata> => {
  const rom = await getRom((await params).slug)

  return { title: rom?.name ?? 'ROM not found' }
}

const RomView = async ({
  params,
}: Pick<PageProps<'/roms/[slug]'>, 'params'>) => {
  const rom = await getRom((await params).slug)

  if (!rom) notFound()

  // as URLs foram validadas como http(s) no envio
  const links = [
    { label: 'Website', href: rom.website },
    { label: 'Source', href: rom.sourceRepo },
  ].filter((link): link is { label: string; href: string } => !!link.href)

  return (
    <>
      <PageHeader
        title={rom.name}
        aside={<RomStatusBadge status={rom.status} />}
      />
      <div className="flex flex-col gap-10">
        {links.length > 0 && (
          <div className="-mt-4 flex flex-wrap gap-2">
            {links.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                <ExternalLink />
                {label}
              </a>
            ))}
          </div>
        )}
        <Section
          title="Projects"
          description="Public builds of this ROM, one per device."
        >
          {rom.projects.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rom.projects.map(
                ({ slug, name, status, distribution, device }) => (
                  <ProjectCard
                    key={slug}
                    slug={slug}
                    name={name}
                    status={status}
                    distribution={distribution}
                    subtitle={`${device.marketName} (${device.codename})`}
                  />
                ),
              )}
            </div>
          ) : (
            <EmptyState>No public projects for this ROM yet.</EmptyState>
          )}
        </Section>
      </div>
    </>
  )
}

const Page = ({ params }: PageProps<'/roms/[slug]'>) => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <Suspense fallback={<PageLoader />}>
        <RomView params={params} />
      </Suspense>
    </div>
  )
}

export { generateMetadata, Page as default }
