'use client'

import { Pencil, Plus } from 'lucide-react'

import { DataTable, type DataTableColumn } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { type ApprovalStatus as Status, editableStatuses } from '@/db/schema'
import { formatDate } from '@/lib/date'

import { ApprovalStatus } from './approval-status'

type Row = {
  id: string
  approvalStatus: Status
  rejectionReason: string | null
  createdAt: Date
}

type SubmissionsTableProps<T extends Row> = {
  rows: T[]
  columns: DataTableColumn<T>[]
  itemLabel: string
  emptyMessage: string
  onNew: () => void
  onEdit: (row: T) => void
}

// lista dos envios de um tipo: só pending e rejected têm o botão de editar
const SubmissionsTable = <T extends Row>({
  rows,
  columns,
  itemLabel,
  emptyMessage,
  onNew,
  onEdit,
}: SubmissionsTableProps<T>) => {
  const allColumns: DataTableColumn<T>[] = [
    ...columns,
    {
      header: 'Status',
      cell: ({ approvalStatus, rejectionReason }) => (
        <ApprovalStatus
          status={approvalStatus}
          rejectionReason={rejectionReason}
        />
      ),
    },
    {
      header: 'Submitted',
      cell: ({ createdAt }) => formatDate(createdAt),
      className: 'text-muted-foreground',
    },
    {
      header: 'Actions',
      srOnlyHeader: true,
      cell: (row) =>
        editableStatuses.includes(row.approvalStatus) && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${itemLabel}`}
            onClick={() => onEdit(row)}
          >
            <Pencil />
          </Button>
        ),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={onNew}>
          <Plus />
          New {itemLabel}
        </Button>
      </div>
      <DataTable rows={rows} columns={allColumns} emptyMessage={emptyMessage} />
    </div>
  )
}

export { SubmissionsTable }
