import type { ReleaseChannel, ReleaseStatus } from '@/db/schema'

const channelLabels: Record<ReleaseChannel, string> = {
  stable: 'Stable',
  beta: 'Beta',
}

const statusLabels: Record<ReleaseStatus, string> = {
  draft: 'Draft',
  published: 'Published',
}

export { channelLabels, statusLabels }
