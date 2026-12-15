import { sql } from 'drizzle-orm'

import { db } from '@/db'
import { envServer } from '@/lib/env-server'

// cada checagem desiste depois disso e conta como down
const checkTimeoutMs = 3000

type Check = { ok: boolean; latencyMs?: number }

const withTimeout = async <T>(promise: Promise<T>) => {
  let timer: ReturnType<typeof setTimeout> | undefined

  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(
      () => reject(new Error(`timed out after ${checkTimeoutMs} ms`)),
      checkTimeoutMs,
    )
  })

  try {
    return await Promise.race([promise, timeout])
  } finally {
    clearTimeout(timer)
  }
}

// a página só mostra ok/down; o erro real vai para o log do pm2
const checkDatabase = async (): Promise<Check> => {
  const start = performance.now()

  try {
    await withTimeout(db.execute(sql`select 1`))

    return { ok: true, latencyMs: Math.round(performance.now() - start) }
  } catch (error) {
    console.error('[status] database check failed:', error)

    return { ok: false }
  }
}

// null = túnel não monitorado (sem CLOUDFLARED_READY_URL, como no dev)
const checkTunnel = async (): Promise<Check | null> => {
  const url = envServer.CLOUDFLARED_READY_URL

  if (!url) return null

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(checkTimeoutMs),
    })

    if (!response.ok) {
      console.error(`[status] tunnel check failed: HTTP ${response.status}`)
    }

    return { ok: response.ok }
  } catch (error) {
    console.error('[status] tunnel check failed:', error)

    return { ok: false }
  }
}

const runChecks = async () => {
  const [database, tunnel] = await Promise.all([checkDatabase(), checkTunnel()])

  return { database, tunnel, checkedAt: new Date() }
}

type SystemStatus = Awaited<ReturnType<typeof runChecks>>

const cacheMs = 30 * 1000

let cached: { at: number; result: Promise<SystemStatus> } | null = null

// cache de ~30 s guardando a promise: requisições ao mesmo tempo dividem uma
// checagem só. Chamar depois de connection(), nunca no build
// ponytail: memória do processo (pm2 com 1 instância); com várias
// instâncias, cada uma checa por conta própria
const getSystemStatus = () => {
  const now = Date.now()

  if (!cached || now - cached.at > cacheMs) {
    cached = { at: now, result: runChecks() }
  }

  return cached.result
}

export { type Check, getSystemStatus, type SystemStatus }
