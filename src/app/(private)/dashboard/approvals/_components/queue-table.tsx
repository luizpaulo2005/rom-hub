'use client'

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
import { formatDate } from '@/lib/date'

type Row = {
  id: string
  createdAt: Date
  submitter: { name: string; username: string | null } | null
}

type Column<T> = {
  header: string
  cell: (row: T) => ReactNode
  className?: string
}

type QueueTableProps<T extends Row> = {
  rows: T[]
  columns: Column<T>[]
  emptyMessage: string
  onReview: (row: T) => void
}

const submitterLabel = (submitter: Row['submitter']) => {
  if (!submitter) return 'Deleted user'

  return submitter.username ? `@${submitter.username}` : submitter.name
}

const QueueTable = <T extends Row>({
  rows,
  columns,
  emptyMessage,
  onReview,
}: QueueTableProps<T>) => {
  if (rows.length === 0) {
    return (
      <p className="text-muted-foreground ring-foreground/10 rounded-xl p-8 text-center ring-1">
        {emptyMessage}
      </p>
    )
  }

  return (
    <div className="ring-foreground/10 rounded-xl ring-1">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map(({ header, className }) => (
              <TableHead key={header} className={className}>
                {header}
              </TableHead>
            ))}
            <TableHead>Submitted by</TableHead>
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
              <TableCell>{submitterLabel(row.submitter)}</TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(row.createdAt)}
              </TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onReview(row)}
                >
                  Review
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export { type Column, QueueTable, submitterLabel }
