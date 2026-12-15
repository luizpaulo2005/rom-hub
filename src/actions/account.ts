'use server'

import { and, eq, ne } from 'drizzle-orm'

import { getSession } from '@/auth/permission'
import { db } from '@/db'
import { user } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'

// LGPD art. 18: sessões, contas vinculadas e pedidos de device saem em
// cascata; comentários, bugs e envios ao catálogo ficam sem autor ("Deleted
// user"). Projects têm FK restrict, então quem é dono apaga antes
const deleteAccount = async (): Promise<ActionResult> => {
  const session = await getSession()

  if (!session) return { ok: false, error: 'You are not signed in.' }

  const { id, role } = session.user

  const ownsProject = await db.query.projects.findFirst({
    where: { ownerId: id },
    columns: { id: true },
  })

  if (ownsProject) {
    return {
      ok: false,
      error: 'Delete your projects before deleting your account.',
    }
  }

  // sem outro admin, ninguém mais gerenciaria cargos
  if (
    role === 'admin' &&
    (await db.$count(user, and(eq(user.role, 'admin'), ne(user.id, id)))) === 0
  ) {
    return {
      ok: false,
      error: 'Promote another admin before deleting your account.',
    }
  }

  try {
    await db.delete(user).where(eq(user.id, id))
  } catch (error) {
    console.error('[account] delete failed:', error)

    return { ok: false, error: 'Could not delete your account. Try again.' }
  }

  return { ok: true }
}

export { deleteAccount }
