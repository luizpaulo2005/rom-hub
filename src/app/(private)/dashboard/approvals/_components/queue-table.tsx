'use client'

import { DataTable, type DataTableColumn } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/date'
import { submitterLabel } from '@/lib/submitter-label'

type Row = {
  id: string
  createdAt: Date
  submitter: { name: string; username: string | null } | null
}

type QueueTableProps<T extends Row> = {
  rows: T[]
  columns: DataTableColumn<T>[]
  emptyMessage: string
  onReview: (row: T) => void
}

const QueueTable = <T extends Row>({
  rows,
  columns,
  emptyMessage,
  onReview,
}: QueueTableProps<T>) => {
  const allColumns: DataTableColumn<T>[] = [
    ...columns,
    {
      header: 'Submitted by',
      cell: ({ submitter }) => submitterLabel(submitter),
    },
    {
      header: 'Submitted',
      cell: ({ createdAt }) => formatDate(createdAt),
      className: 'text-muted-foreground',
    },
    {
      header: 'Actions',
      srOnlyHeader: true,
      cell: (row) => (
        <Button variant="outline" size="sm" onClick={() => onReview(row)}>
          Review
        </Button>
      ),
    },
  ]

  return (
    <DataTable rows={rows} columns={allColumns} emptyMessage={emptyMessage} />
  )
}

export { QueueTable }
