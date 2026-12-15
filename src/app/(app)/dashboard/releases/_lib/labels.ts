import type { CheckStatus, ReleaseChannel, ReleaseStatus } from '@/db/schema'

const channelLabels: Record<ReleaseChannel, string> = {
  stable: 'Stable',
  beta: 'Beta',
}

const statusLabels: Record<ReleaseStatus, string> = {
  draft: 'Draft',
  published: 'Published',
}

const checkStatusLabels: Record<CheckStatus, string> = {
  works: 'Works',
  partial: 'Partial',
  broken: 'Broken',
  untested: 'Untested',
}

export { channelLabels, checkStatusLabels, statusLabels }
