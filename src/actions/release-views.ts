'use server'

import { createHmac } from 'node:crypto'

import { headers } from 'next/headers'
import { z } from 'zod'

import { getSession } from '@/auth/permission'
import { db } from '@/db'
import { releaseViews } from '@/db/schema'
import { envServer } from '@/lib/env-server'
import { publicRelease } from '@/lib/public'

const viewSchema = z.object({
  releaseId: z.uuid(),
  // o visitorId do FingerprintJS é um hash de 128 bits em hex
  visitorId: z.string().regex(/^[0-9a-f]{32}$/),
})

// o visitorId vem do navegador e pode ser forjado: o limite por IP segura
// quem tenta inflar o número. Folgado por causa de operadora com IP dividido
// ponytail: janela fixa em memória, vale enquanto o pm2 roda uma instância;
// com mais de uma, contar no banco ou redis
const rateLimitWindowMs = 10 * 60 * 1000
const maxViewsPerWindow = 100
const viewsByIp = new Map<string, number>()
let windowStart = 0

const isRateLimited = (ip: string) => {
  const now = Date.now()

  if (now - windowStart > rateLimitWindowMs) {
    viewsByIp.clear()
    windowStart = now
  }

  const total = (viewsByIp.get(ip) ?? 0) + 1
  viewsByIp.set(ip, total)

  return total > maxViewsPerWindow
}

// release e dia entram no hash: o banco não permite ligar as visitas da mesma
// pessoa entre releases ou dias
const hashVisitor = (releaseId: string, day: string, visitorId: string) =>
  createHmac('sha256', envServer.BETTER_AUTH_SECRET)
    .update(`release-view:${releaseId}:${day}:${visitorId}`)
    .digest('hex')

// 1 view por visitante por release por dia (UTC); o dono não conta
const recordReleaseView = async (
  releaseId: string,
  visitorId: string,
): Promise<void> => {
  const parsed = viewSchema.safeParse({ releaseId, visitorId })

  if (!parsed.success) return

  const ip = (await headers()).get('cf-connecting-ip') ?? 'unknown'

  if (isRateLimited(ip)) return

  const release = await db.query.releases.findFirst({
    where: { id: parsed.data.releaseId, ...publicRelease },
    columns: { id: true },
    with: { project: { columns: { ownerId: true } } },
  })

  if (!release) return

  const session = await getSession()

  if (session?.user.id === release.project.ownerId) return

  const day = new Date().toISOString().slice(0, 10)

  await db
    .insert(releaseViews)
    .values({
      releaseId: release.id,
      day,
      visitorHash: hashVisitor(release.id, day, parsed.data.visitorId),
    })
    .onConflictDoNothing()
}

export { recordReleaseView }
