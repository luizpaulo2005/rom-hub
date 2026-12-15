import { Badge } from '@/components/ui/badge'
import type { ProjectStatus, RomStatus } from '@/db/schema'
import { projectStatusLabels, romStatusLabels } from '@/lib/labels'

type BadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive'

const projectStatusVariants: Record<ProjectStatus, BadgeVariant> = {
  active: 'default',
  beta: 'secondary',
  paused: 'outline',
  discontinued: 'destructive',
}

const romStatusVariants: Record<RomStatus, BadgeVariant> = {
  active: 'default',
  paused: 'outline',
  discontinued: 'destructive',
}

const ProjectStatusBadge = ({ status }: { status: ProjectStatus }) => (
  <Badge variant={projectStatusVariants[status]}>
    {projectStatusLabels[status]}
  </Badge>
)

const RomStatusBadge = ({ status }: { status: RomStatus }) => (
  <Badge variant={romStatusVariants[status]}>{romStatusLabels[status]}</Badge>
)

export { ProjectStatusBadge, RomStatusBadge }
