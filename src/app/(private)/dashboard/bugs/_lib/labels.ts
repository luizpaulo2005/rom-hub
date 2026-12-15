import type { BugSeverity } from '@/db/schema'

const severityLabels: Record<BugSeverity, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export { severityLabels }
