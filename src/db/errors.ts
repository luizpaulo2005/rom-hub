import { DrizzleQueryError } from 'drizzle-orm'

// devolve as colunas de um unique violado (código 23505 do Postgres), lidas
// do detail "Key (slug)=(x) already exists." ou 'Key ("deviceId", model)=...'
const uniqueViolationColumns = (error: unknown) => {
  const cause = error instanceof DrizzleQueryError ? error.cause : error

  if (!cause || typeof cause !== 'object') return null
  if (!('code' in cause) || cause.code !== '23505') return null
  if (!('detail' in cause) || typeof cause.detail !== 'string') return null

  const match = /^Key \((.+?)\)=/.exec(cause.detail)

  return match ? match[1].split(',').map((c) => c.trim().replace(/"/g, '')) : []
}

export { uniqueViolationColumns }
