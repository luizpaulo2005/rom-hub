import type { ReactNode } from 'react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { Spec } from '@/db/schema'

type Detail = { label: string; value: ReactNode }

// rótulo e valor em duas colunas; vazio vira travessão
const DetailList = ({ details }: { details: Detail[] }) => {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
      {details.map(({ label, value }) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="min-w-0 break-words">{value || '—'}</dd>
        </div>
      ))}
    </dl>
  )
}

const ExternalLink = ({ href }: { href: string | null }) => {
  if (!href) return null

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-3"
    >
      {href}
    </a>
  )
}

// specs agrupadas por seção, na ordem em que foram enviadas
const SpecsTable = ({ specs }: { specs: Spec[] }) => {
  if (specs.length === 0) {
    return <p className="text-muted-foreground">No specs.</p>
  }

  const groups = Map.groupBy(specs, ({ group }) => group)

  return (
    <div className="flex flex-col gap-4">
      {[...groups].map(([group, rows]) => (
        <section key={group} className="flex flex-col gap-1">
          <h3 className="font-medium">{group}</h3>
          <DetailList
            details={rows.map(({ label, value }) => ({ label, value }))}
          />
        </section>
      ))}
    </div>
  )
}

type Variant = {
  id: string
  model: string
  region: string | null
  notes: string | null
}

const VariantsTable = ({ variants }: { variants: Variant[] }) => {
  if (variants.length === 0) {
    return <p className="text-muted-foreground">No variants.</p>
  }

  return (
    <div className="ring-foreground/10 rounded-xl ring-1">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Model</TableHead>
            <TableHead>Region</TableHead>
            <TableHead>Notes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {variants.map(({ id, model, region, notes }) => (
            <TableRow key={id}>
              <TableCell className="font-mono">{model}</TableCell>
              <TableCell>{region ?? '—'}</TableCell>
              <TableCell className="whitespace-normal">
                {notes ?? '—'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export { DetailList, ExternalLink, SpecsTable, VariantsTable }
