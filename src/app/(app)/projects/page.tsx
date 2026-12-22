import type { Metadata } from 'next'
import { Suspense } from 'react'

import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { PageLoader } from '@/components/page-loader'
import { ProjectCard } from '@/components/project-card'

import { getProjects } from './_lib/queries'

const metadata: Metadata = {
  title: 'Projects',
}

const ProjectList = async () => {
  const projects = await getProjects()

  if (projects.length === 0) {
    return <EmptyState>No public projects yet.</EmptyState>
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map(({ slug, name, status, distribution, rom, device }) => (
        <ProjectCard
          key={slug}
          slug={slug}
          name={name}
          status={status}
          distribution={distribution}
          subtitle={`${rom.name} · ${device.marketName} (${device.codename})`}
        />
      ))}
    </div>
  )
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <PageHeader
        title="Projects"
        description="ROM builds for a device, kept by their maintainers."
      />
      <Suspense fallback={<PageLoader />}>
        <ProjectList />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
