'use client'

import { Pencil, Plus } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { type ApprovalStatus as Status, editableStatuses } from '@/db/schema'
import { formatDate } from '@/lib/date'

import { ApprovalStatus } from './approval-status'

type Row = {
  id: string
  approvalStatus: Status
  rejectionReason: string | null
  createdAt: Date
}

type Column<T> = {
  header: string
  cell: (row: T) => ReactNode
  className?: string
}

type SubmissionsTableProps<T extends Row> = {
  rows: T[]
  columns: Column<T>[]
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
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={onNew}>
          <Plus />
          New {itemLabel}
        </Button>
      </div>
      {rows.length === 0 ? (
        <p className="text-muted-foreground ring-foreground/10 rounded-xl p-8 text-center ring-1">
          {emptyMessage}
        </p>
      ) : (
        <div className="ring-foreground/10 rounded-xl ring-1">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map(({ header, className }) => (
                  <TableHead key={header} className={className}>
                    {header}
                  </TableHead>
                ))}
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead className="w-0">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  {columns.map(({ header, cell, className }) => (
                    <TableCell key={header} className={className}>
                      {cell(row)}
                    </TableCell>
                  ))}
                  <TableCell>
                    <ApprovalStatus
                      status={row.approvalStatus}
                      rejectionReason={row.rejectionReason}
                    />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(row.createdAt)}
                  </TableCell>
                  <TableCell>
                    {editableStatuses.includes(row.approvalStatus) && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${itemLabel}`}
                        onClick={() => onEdit(row)}
                      >
                        <Pencil />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}

export { type Column, SubmissionsTable }
