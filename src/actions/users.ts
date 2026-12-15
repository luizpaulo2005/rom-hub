'use server'

import { refresh } from 'next/cache'
import { headers } from 'next/headers'
import { z } from 'zod'

import { auth } from '@/auth'
import { getSession, hasPermission } from '@/auth/permission'
import type { ActionResult } from '@/lib/action-result'
import { invalidInput } from '@/lib/catalog-submission'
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

  try {
    await auth.api.setRole({
      body: { userId, role: parsed.data.role },
      headers: await headers(),
    })
  } catch (error) {
    console.error('[users] set role failed:', error)

    return { ok: false, error: 'Could not change the role. Try again.' }
  }

  refresh()

  return { ok: true }
}

export { setUserRole }
