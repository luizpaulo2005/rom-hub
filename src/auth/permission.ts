import { headers } from 'next/headers'

import { auth } from '.'
import type { statement } from './permissions'
import type { roles } from './roles'

type Permissions = {
  [K in keyof typeof statement]?: (typeof statement)[K][number][]
}

const getSession = async () => auth.api.getSession({ headers: await headers() })

// checa pelo cargo (sem ida ao banco); conta sem cargo conta como user
const hasPermission = async (
  role: string | null | undefined,
  permissions: Permissions,
) => {
  const { success } = await auth.api.userHasPermission({
    body: { role: (role ?? 'user') as keyof typeof roles, permissions },
  })

  return success
}

// id do usuário logado, se o cargo dele tem as permissões; senão null
const getUserIdWithPermission = async (permissions: Permissions) => {
  const session = await getSession()

  if (!session) return null
  if (!(await hasPermission(session.user.role, permissions))) return null

  return session.user.id
}

export { getSession, getUserIdWithPermission, hasPermission, type Permissions }
