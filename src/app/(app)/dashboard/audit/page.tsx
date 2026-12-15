import { Loader2 } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { getUserIdWithPermission } from '@/auth/permission'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { db } from '@/db'
import { formatDateTime } from '@/lib/date'
import { auditActionLabels } from '@/lib/labels'
import { submitterLabel } from '@/lib/submitter-label'

const metadata: Metadata = {
  title: 'Audit log',
}

// ponytail: só os 200 mais recentes; paginar como o feed se precisar de mais
const getAuditLogs = () =>
  db.query.auditLogs.findMany({
    orderBy: { id: 'desc' },
    limit: 200,
    columns: { id: true, action: true, summary: true, createdAt: true },
    with: { actor: { columns: { name: true, username: true } } },
  })

type AuditRow = Awaited<ReturnType<typeof getAuditLogs>>[number]

const columns: DataTableColumn<AuditRow>[] = [
  {
    header: 'Action',
    cell: ({ action }) => (
      <Badge variant="outline">{auditActionLabels[action]}</Badge>
    ),
  },
  {
    header: 'Details',
    cell: ({ summary }) => <span className="whitespace-normal">{summary}</span>,
  },
  { header: 'By', cell: ({ actor }) => submitterLabel(actor) },
  {
    header: 'When',
    cell: ({ createdAt }) => formatDateTime(createdAt),
    className: 'text-muted-foreground',
  },
]

// o proxy já exige login; aqui falta conferir o cargo (admin)
const AuditLog = async () => {
  if (!(await getUserIdWithPermission({ auditLog: ['list'] }))) notFound()

  return (
    <DataTable
      rows={await getAuditLogs()}
      columns={columns}
      emptyMessage="Nothing recorded yet."
    />
  )
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Audit log</h1>
        <p className="text-muted-foreground text-sm">
          Role changes, deletions and comment moderation, newest first.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="text-muted-foreground flex justify-center py-16">
            <Loader2 className="size-5 animate-spin" />
          </div>
        }
      >
        <AuditLog />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
