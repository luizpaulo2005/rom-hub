import type { ProjectStatus } from '@/db/schema'

// regra 2: público = project public e release published. Toda query da área
// pública filtra por aqui (where do RQB), nunca repete a regra à mão
const publicProject = { visibility: 'public' as const }

const publicRelease = {
  status: 'published' as const,
  project: publicProject,
}

// device "supported" = tem project público ativo ou em beta
const supportedStatuses: ProjectStatus[] = ['active', 'beta']

const supportingProject = {
  ...publicProject,
  status: { in: supportedStatuses },
}

export { publicProject, publicRelease, supportedStatuses, supportingProject }
