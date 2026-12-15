import { db } from '@/db'
import type { ActionResult } from '@/lib/action-result'
import { compareReleases } from '@/lib/release-order'
import type { BugFormData } from '@/lib/validation/bugs'

// regras do bug, para criar, editar, aceitar report e "Track as bug": o
// project é do usuário, found in e fixed in são releases dele e a correção
// não vem antes de onde o bug foi encontrado. Devolve o erro, ou null se ok
const checkBug = async (
  bug: BugFormData,
  userId: string,
): Promise<ActionResult | null> => {
  const project = await db.query.projects.findFirst({
    where: { id: bug.projectId, ownerId: userId },
    columns: { id: true },
    with: {
      releases: {
        where: {
          id: { in: [bug.foundInId, bug.fixedInId ?? bug.foundInId] },
        },
        columns: { id: true, buildDate: true, createdAt: true },
      },
    },
  })

  if (!project) {
    return {
      ok: false,
      error: 'Select one of your projects.',
      fieldErrors: { projectId: 'This project is not available' },
    }
  }

  const foundIn = project.releases.find(({ id }) => id === bug.foundInId)
  const fixedIn = project.releases.find(({ id }) => id === bug.fixedInId)

  if (!foundIn) {
    return {
      ok: false,
      error: 'Select a release of this project.',
      fieldErrors: { foundInId: 'This release is not available' },
    }
  }

  if (bug.fixedInId && !fixedIn) {
    return {
      ok: false,
      error: 'Select a release of this project.',
      fieldErrors: { fixedInId: 'This release is not available' },
    }
  }

  if (fixedIn && compareReleases(fixedIn, foundIn) <= 0) {
    return {
      ok: false,
      error: 'The fix must come in a later release.',
      fieldErrors: {
        fixedInId: 'Must be after the release where it was found',
      },
    }
  }

  return null
}

export { checkBug }
