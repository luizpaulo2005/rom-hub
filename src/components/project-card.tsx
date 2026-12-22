import { Package } from 'lucide-react'
import Link from 'next/link'

import {
  ProjectDistributionBadge,
  ProjectStatusBadge,
} from '@/components/status-badges'
import type { ProjectDistribution, ProjectStatus } from '@/db/schema'

type ProjectCardProps = {
  slug: string
  name: string
  status: ProjectStatus
  distribution: ProjectDistribution
  // a linha de baixo muda com a página: na do device mostra a ROM, na da
  // ROM mostra o device
  subtitle: string
}

const ProjectCard = ({
  slug,
  name,
  status,
  distribution,
  subtitle,
}: ProjectCardProps) => (
  <Link
    href={`/projects/${slug}`}
    className="ring-foreground/10 hover:bg-muted/50 flex flex-col gap-2 rounded-xl p-4 ring-1 transition-colors"
  >
    <div className="flex items-start justify-between gap-2">
      <Package className="text-muted-foreground size-4" />
      <div className="flex flex-wrap justify-end gap-1">
        <ProjectDistributionBadge distribution={distribution} />
        <ProjectStatusBadge status={status} />
      </div>
    </div>
    <span className="font-medium">{name}</span>
    <span className="text-muted-foreground text-sm">{subtitle}</span>
  </Link>
)

export { ProjectCard }
