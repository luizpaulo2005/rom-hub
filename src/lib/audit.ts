import { db } from '@/db'
import { auditLogs } from '@/db/schema'

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

// grava no log de auditoria. Dentro de uma transação, passe o tx dela: a ação
// e o registro entram ou caem juntos
const audit = (
  executor: typeof db | Transaction,
  entry: typeof auditLogs.$inferInsert,
) => executor.insert(auditLogs).values(entry)

export { audit }
