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

// regra 10: evento do feed só aparece se o project é público e, quando é de
// release, se ela segue publicada
const publicActivity = {
  project: publicProject,
  OR: [
    { releaseId: { isNull: true as const } },
    { release: { status: 'published' as const } },
  ],
}

export {
  publicActivity,
  publicProject,
  publicRelease,
  supportedStatuses,
  supportingProject,
}
