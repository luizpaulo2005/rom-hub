'use server'

import { refresh } from 'next/cache'
import { headers } from 'next/headers'
import { z } from 'zod'

import { auth } from '@/auth'
import { getSession, hasPermission } from '@/auth/permission'
import type { UserRole } from '@/auth/roles'
import { db } from '@/db'
import type { ActionResult } from '@/lib/action-result'
import { audit } from '@/lib/audit'
import { invalidInput } from '@/lib/catalog-submission'
import { roleLabels } from '@/lib/labels'
import { submitterLabel } from '@/lib/submitter-label'
import { type RoleFormInput, roleFormSchema } from '@/lib/validation/users'

const forbidden: ActionResult = {
  ok: false,
  error: 'You are not allowed to manage users.',
}

// pelo endpoint do plugin admin, que confere a permissão de novo. O admin
// não muda o próprio cargo, para não perder o acesso sem querer
const setUserRole = async (
  userId: string,
  input: RoleFormInput,
): Promise<ActionResult> => {
  const session = await getSession()

  if (!session) return forbidden
  if (!(await hasPermission(session.user.role, { user: ['set-role'] }))) {
    return forbidden
  }

  const parsed = roleFormSchema.safeParse(input)

  if (!parsed.success || !z.uuid().safeParse(userId).success) {
    return invalidInput
  }

  if (userId === session.user.id) {
    return { ok: false, error: 'You cannot change your own role.' }
  }

  const target = await db.query.user.findFirst({
    where: { id: userId },
    columns: { name: true, username: true, role: true },
  })

  if (!target) return { ok: false, error: 'This user was not found.' }

  const from = (target.role ?? 'user') as UserRole
  const to = parsed.data.role

  try {
    await auth.api.setRole({
      body: { userId, role: to },
      headers: await headers(),
    })
  } catch (error) {
    console.error('[users] set role failed:', error)

    return { ok: false, error: 'Could not change the role. Try again.' }
  }

  // o setRole roda fora da nossa transação; o log vem logo depois
  if (from !== to) {
    await audit(db, {
      actorId: session.user.id,
      action: 'user.role_change',
      targetId: userId,
      summary: `${submitterLabel(target)}: ${roleLabels[from]} → ${roleLabels[to]}`,
    })
  }

  refresh()

  return { ok: true }
}

export { setUserRole }
