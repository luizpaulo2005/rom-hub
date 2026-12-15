import { Package } from 'lucide-react'
import Link from 'next/link'

import { ProjectStatusBadge } from '@/components/status-badges'
import type { ProjectStatus } from '@/db/schema'

type ProjectCardProps = {
  slug: string
  name: string
  status: ProjectStatus
  // a linha de baixo muda com a página: na do device mostra a ROM, na da
  // ROM mostra o device
  subtitle: string
}

const ProjectCard = ({ slug, name, status, subtitle }: ProjectCardProps) => (
  <Link
    href={`/projects/${slug}`}
    className="ring-foreground/10 hover:bg-muted/50 flex flex-col gap-2 rounded-xl p-4 ring-1 transition-colors"
  >
    <div className="flex items-start justify-between gap-2">
      <Package className="text-muted-foreground size-4" />
      <ProjectStatusBadge status={status} />
    </div>
    <span className="font-medium">{name}</span>
    <span className="text-muted-foreground text-sm">{subtitle}</span>
  </Link>
)

export { ProjectCard }
