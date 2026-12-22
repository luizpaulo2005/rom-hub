import type { UserRole } from '@/auth/roles'
import type {
  AuditAction,
  BugReportStatus,
  BugSeverity,
  CheckStatus,
  DeviceRequestStatus,
  NoticeSeverity,
  ProjectDistribution,
  ProjectStatus,
  ProjectVisibility,
  ReleaseChannel,
  ReleaseStatus,
  RomStatus,
} from '@/db/schema'

// rótulos de status usados no dashboard e na área pública
const projectStatusLabels: Record<ProjectStatus, string> = {
  active: 'Active',
  beta: 'Beta',
  paused: 'Paused',
  discontinued: 'Discontinued',
}

const projectDistributionLabels: Record<ProjectDistribution, string> = {
  official: 'Official',
  unofficial: 'Unofficial',
}

const visibilityLabels: Record<ProjectVisibility, string> = {
  public: 'Public',
  private: 'Private',
}

const romStatusLabels: Record<RomStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  discontinued: 'Discontinued',
}

const channelLabels: Record<ReleaseChannel, string> = {
  stable: 'Stable',
  beta: 'Beta',
}

const releaseStatusLabels: Record<ReleaseStatus, string> = {
  draft: 'Draft',
  published: 'Published',
}

const checkStatusLabels: Record<CheckStatus, string> = {
  works: 'Works',
  partial: 'Partial',
  broken: 'Broken',
  untested: 'Untested',
}

const severityLabels: Record<BugSeverity, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

const deviceRequestStatusLabels: Record<DeviceRequestStatus, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  rejected: 'Rejected',
}

const bugReportStatusLabels: Record<BugReportStatus, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  rejected: 'Rejected',
  duplicate: 'Duplicate',
}

const noticeSeverityLabels: Record<NoticeSeverity, string> = {
  info: 'Info',
  maintenance: 'Maintenance',
  warning: 'Warning',
  critical: 'Critical',
}

const roleLabels: Record<UserRole, string> = {
  user: 'User',
  maintainer: 'Maintainer',
  admin: 'Admin',
}

const auditActionLabels: Record<AuditAction, string> = {
  'user.role_change': 'Role changed',
  'project.delete': 'Project deleted',
  'release.delete': 'Release deleted',
  'bug.delete': 'Bug deleted',
  'notice.delete': 'Notice deleted',
  'comment.moderate': 'Comment removed',
}

export {
  auditActionLabels,
  bugReportStatusLabels,
  channelLabels,
  checkStatusLabels,
  deviceRequestStatusLabels,
  noticeSeverityLabels,
  projectDistributionLabels,
  projectStatusLabels,
  releaseStatusLabels,
  roleLabels,
  romStatusLabels,
  severityLabels,
  visibilityLabels,
}
