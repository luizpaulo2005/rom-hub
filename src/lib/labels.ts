import type { ProjectStatus, ProjectVisibility, RomStatus } from '@/db/schema'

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

export { projectStatusLabels, romStatusLabels, visibilityLabels }
