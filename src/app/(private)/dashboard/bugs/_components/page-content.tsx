'use client'

import { Pencil, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'

import { deleteBug } from '@/actions/bugs'
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { BugSeverity } from '@/db/schema'
import { useDialog } from '@/hooks/use-dialog'

import { severityLabels } from '../_lib/labels'
import type { BugRow, Bugs } from '../_lib/queries'
import { BugDialog } from './bug-dialog'

const severityVariants: Record<
  BugSeverity,
  'secondary' | 'outline' | 'destructive'
> = {
  low: 'outline',
  medium: 'secondary',
  high: 'destructive',
}

const PageContent = ({ bugs, projectOptions }: Bugs) => {
  const bugDialog = useDialog<BugRow>()
  const deleteDialog = useDialog<BugRow>()

  const columns: DataTableColumn<BugRow>[] = [
    {
      header: 'Bug',
      cell: ({ title, project }) => (
        <div className="flex flex-col">
          <span className="font-medium whitespace-normal">{title}</span>
          <span className="text-muted-foreground text-xs">{project.name}</span>
        </div>
      ),
    },
    {
      header: 'Severity',
      cell: ({ severity }) => (
        <Badge variant={severityVariants[severity]}>
          {severityLabels[severity]}
        </Badge>
      ),
    },
    {
      header: 'Found in',
      cell: ({ foundIn }) =>
        foundIn ? (
          <span className="font-mono">{foundIn.versionTag}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      header: 'Fixed in',
      cell: ({ fixedIn }) =>
        fixedIn ? (
          <span className="font-mono">{fixedIn.versionTag}</span>
        ) : (
          <Badge variant="secondary">Open</Badge>
        ),
    },
    {
      header: 'Actions',
      srOnlyHeader: true,
      cell: (bug) => (
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${bug.title}`}
            onClick={() => bugDialog.openWith(bug)}
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${bug.title}`}
            onClick={() => deleteDialog.openWith(bug)}
          >
            <Trash2 />
          </Button>
        </div>
      ),
    },
  ]

  const hasReleases = projectOptions.some(({ releases }) => releases.length)
  const toDelete = deleteDialog.item

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-end gap-3">
          {!hasReleases && (
            <p className="text-muted-foreground text-sm">
              Bugs are tracked per release.{' '}
              <Link
                href="/dashboard/releases"
                className="text-foreground underline underline-offset-4"
              >
                Create a release
              </Link>{' '}
              first.
            </p>
          )}
          <Button onClick={bugDialog.openNew} disabled={!hasReleases}>
            <Plus />
            New bug
          </Button>
        </div>
        <DataTable
          rows={bugs}
          columns={columns}
          emptyMessage="You haven't tracked any bugs yet."
        />
      </div>
      <BugDialog
        open={bugDialog.open}
        onOpenChange={bugDialog.onOpenChange}
        bug={bugDialog.item}
        projectOptions={projectOptions}
      />
      <ConfirmDeleteDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title="Delete this bug?"
        description={`"${toDelete?.title ?? ''}" will be removed from all releases. This cannot be undone.`}
        successMessage="Bug deleted."
        onConfirm={() => deleteBug(toDelete?.id ?? '')}
      />
    </>
  )
}

export { PageContent }
