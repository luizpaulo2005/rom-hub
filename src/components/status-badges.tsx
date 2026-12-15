import { Badge } from '@/components/ui/badge'
import type {
  BugReportStatus,
  BugSeverity,
  CheckStatus,
  DeviceRequestStatus,
  NoticeSeverity,
  ProjectStatus,
  RomStatus,
} from '@/db/schema'
import {
  bugReportStatusLabels,
  checkStatusLabels,
  deviceRequestStatusLabels,
  noticeSeverityLabels,
  projectStatusLabels,
  romStatusLabels,
  severityLabels,
} from '@/lib/labels'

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

const checkStatusVariants: Record<CheckStatus, BadgeVariant> = {
  works: 'default',
  partial: 'secondary',
  broken: 'destructive',
  untested: 'outline',
}

const severityVariants: Record<BugSeverity, BadgeVariant> = {
  low: 'outline',
  medium: 'secondary',
  high: 'destructive',
}

const CheckStatusBadge = ({ status }: { status: CheckStatus }) => (
  <Badge variant={checkStatusVariants[status]}>
    {checkStatusLabels[status]}
  </Badge>
)

const SeverityBadge = ({ severity }: { severity: BugSeverity }) => (
  <Badge variant={severityVariants[severity]}>{severityLabels[severity]}</Badge>
)

const ProjectStatusBadge = ({ status }: { status: ProjectStatus }) => (
  <Badge variant={projectStatusVariants[status]}>
    {projectStatusLabels[status]}
  </Badge>
)

const RomStatusBadge = ({ status }: { status: RomStatus }) => (
  <Badge variant={romStatusVariants[status]}>{romStatusLabels[status]}</Badge>
)

const deviceRequestStatusVariants: Record<DeviceRequestStatus, BadgeVariant> = {
  pending: 'outline',
  accepted: 'default',
  rejected: 'destructive',
}

const DeviceRequestStatusBadge = ({
  status,
}: {
  status: DeviceRequestStatus
}) => (
  <Badge variant={deviceRequestStatusVariants[status]}>
    {deviceRequestStatusLabels[status]}
  </Badge>
)

const bugReportStatusVariants: Record<BugReportStatus, BadgeVariant> = {
  pending: 'outline',
  accepted: 'default',
  rejected: 'destructive',
  duplicate: 'secondary',
}

const BugReportStatusBadge = ({ status }: { status: BugReportStatus }) => (
  <Badge variant={bugReportStatusVariants[status]}>
    {bugReportStatusLabels[status]}
  </Badge>
)

const noticeSeverityVariants: Record<NoticeSeverity, BadgeVariant> = {
  info: 'outline',
  maintenance: 'secondary',
  warning: 'default',
  critical: 'destructive',
}

const NoticeSeverityBadge = ({ severity }: { severity: NoticeSeverity }) => (
  <Badge variant={noticeSeverityVariants[severity]}>
    {noticeSeverityLabels[severity]}
  </Badge>
)

export {
  BugReportStatusBadge,
  CheckStatusBadge,
  DeviceRequestStatusBadge,
  NoticeSeverityBadge,
  ProjectStatusBadge,
  RomStatusBadge,
  SeverityBadge,
}
