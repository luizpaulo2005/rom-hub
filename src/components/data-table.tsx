import type { ReactNode } from 'react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type DataTableColumn<T> = {
  header: string
  cell: (row: T) => ReactNode
  className?: string
  // coluna de ações: o cabeçalho fica só para leitor de tela
  srOnlyHeader?: boolean
}

type DataTableProps<T extends { id: string }> = {
  rows: T[]
  columns: DataTableColumn<T>[]
  emptyMessage: string
}

// tabela em card (rounded-xl + ring), com estado vazio no mesmo card
const DataTable = <T extends { id: string }>({
  rows,
  columns,
  emptyMessage,
}: DataTableProps<T>) => {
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
            {columns.map(({ header, className, srOnlyHeader }) => (
              <TableHead
                key={header}
                className={srOnlyHeader ? 'w-0' : className}
              >
                {srOnlyHeader ? (
                  <span className="sr-only">{header}</span>
                ) : (
                  header
                )}
              </TableHead>
            ))}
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
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export { DataTable, type DataTableColumn }
