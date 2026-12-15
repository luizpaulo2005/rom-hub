'use server'

import { and, eq, gt, isNull, or } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { z } from 'zod'

import { getUserIdWithPermission } from '@/auth/permission'
import { db } from '@/db'
import { notices } from '@/db/schema'
import type { ActionResult } from '@/lib/action-result'
import { audit } from '@/lib/audit'
import { invalidInput } from '@/lib/catalog-submission'
import {
  type NoticeFormInput,
  noticeFormSchema,
} from '@/lib/validation/notices'

const forbidden: ActionResult = {
  ok: false,
  error: 'You are not allowed to manage notices.',
}

const noticeNotFound: ActionResult = {
  ok: false,
  error: 'This notice was not found.',
}

const isUuid = (id: string) => z.uuid().safeParse(id).success

// sem id cria; com id edita
const saveNotice = async (
  input: NoticeFormInput,
  id?: string,
): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({
    notice: [id ? 'update' : 'create'],
  })

  if (!userId) return forbidden

  const parsed = noticeFormSchema.safeParse(input)

  if (!parsed.success || (id && !isUuid(id))) return invalidInput

  if (!id) {
    await db.insert(notices).values({ ...parsed.data, createdBy: userId })
  } else {
    const [updated] = await db
      .update(notices)
      .set(parsed.data)
      .where(eq(notices.id, id))
      .returning({ id: notices.id })

    if (!updated) return noticeNotFound
  }

  refresh()

  return { ok: true }
}

// encerra agora um aviso ainda sem fim ou com fim no futuro
const endNotice = async (id: string): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({ notice: ['update'] })

  if (!userId) return forbidden
  if (!isUuid(id)) return invalidInput

  const now = new Date()

  const [ended] = await db
    .update(notices)
    .set({ endsAt: now })
    .where(
      and(
        eq(notices.id, id),
        or(isNull(notices.endsAt), gt(notices.endsAt, now)),
      ),
    )
    .returning({ id: notices.id })

  if (!ended) {
    return { ok: false, error: 'This notice was not found or already ended.' }
  }

  refresh()

  return { ok: true }
}

const deleteNotice = async (id: string): Promise<ActionResult> => {
  const userId = await getUserIdWithPermission({ notice: ['delete'] })

  if (!userId) return forbidden
  if (!isUuid(id)) return invalidInput

  const deleted = await db.transaction(async (tx) => {
    const [notice] = await tx
      .delete(notices)
      .where(eq(notices.id, id))
      .returning({ title: notices.title })

    if (notice) {
      await audit(tx, {
        actorId: userId,
        action: 'notice.delete',
        targetId: id,
        summary: notice.title,
      })
    }

    return !!notice
  })

  if (!deleted) return noticeNotFound

  refresh()

  return { ok: true }
}

export { deleteNotice, endNotice, saveNotice }
