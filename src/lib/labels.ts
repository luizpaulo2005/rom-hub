import type {
  BugSeverity,
  CheckStatus,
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

export {
  channelLabels,
  checkStatusLabels,
  projectStatusLabels,
  releaseStatusLabels,
  romStatusLabels,
  severityLabels,
  visibilityLabels,
}
