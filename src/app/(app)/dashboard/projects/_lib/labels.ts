import type { ProjectStatus, ProjectVisibility } from '@/db/schema'

const statusLabels: Record<ProjectStatus, string> = {
  active: 'Active',
  beta: 'Beta',
  paused: 'Paused',
  discontinued: 'Discontinued',
}

const visibilityLabels: Record<ProjectVisibility, string> = {
  public: 'Public',
  private: 'Private',
}

export { statusLabels, visibilityLabels }
