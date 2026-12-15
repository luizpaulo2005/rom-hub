'use client'

import { ListChecks, Pencil, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'

import { deleteRelease } from '@/actions/releases'
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useDialog } from '@/hooks/use-dialog'
import { dayjs } from '@/lib/date'
import { channelLabels, releaseStatusLabels } from '@/lib/labels'

import type { ReleaseRow, Releases } from '../_lib/queries'
import { ChecksDialog } from './checks-dialog'
import { ReleaseDialog } from './release-dialog'

const PageContent = ({ releases, projectOptions }: Releases) => {
  const releaseDialog = useDialog<ReleaseRow>()
  const deleteDialog = useDialog<ReleaseRow>()
  const checksDialog = useDialog<ReleaseRow>()

  const columns: DataTableColumn<ReleaseRow>[] = [
    {
      header: 'Release',
      cell: ({ versionTag, project }) => (
        <div className="flex flex-col">
          <span className="font-mono font-medium">{versionTag}</span>
          <span className="text-muted-foreground text-xs">{project.name}</span>
        </div>
      ),
    },
    { header: 'Android', cell: ({ androidVersion }) => androidVersion },
    {
      header: 'Channel',
      cell: ({ channel }) => (
        <Badge variant={channel === 'beta' ? 'secondary' : 'outline'}>
          {channelLabels[channel]}
        </Badge>
      ),
    },
    {
      header: 'Status',
      cell: ({ status }) => (
        <Badge variant={status === 'published' ? 'default' : 'secondary'}>
          {releaseStatusLabels[status]}
        </Badge>
      ),
    },
    {
      // data pura (sem hora): formatar com fuso pode mostrar o dia anterior
      header: 'Build date',
      cell: ({ buildDate }) => dayjs(buildDate).format('MMM D, YYYY'),
      className: 'text-muted-foreground',
    },
    {
      header: 'Files',
      cell: ({ files }) => files.length,
      className: 'tabular-nums',
    },
    {
      // testados (status diferente de untested) sobre o total
      header: 'Checks',
      cell: ({ checks }) => (
        <span className="tabular-nums">
          {checks.filter(({ status }) => status !== 'untested').length}/
          {checks.length}
          <span className="text-muted-foreground"> tested</span>
        </span>
      ),
    },
    {
      header: 'Actions',
      srOnlyHeader: true,
      cell: (release) => (
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Checks of ${release.versionTag}`}
            onClick={() => checksDialog.openWith(release)}
          >
            <ListChecks />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${release.versionTag}`}
            onClick={() => releaseDialog.openWith(release)}
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${release.versionTag}`}
            onClick={() => deleteDialog.openWith(release)}
          >
            <Trash2 />
          </Button>
        </div>
      ),
    },
  ]

  const hasProjects = projectOptions.length > 0
  const toDelete = deleteDialog.item

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-end gap-3">
          {!hasProjects && (
            <p className="text-muted-foreground text-sm">
              <Link
                href="/dashboard/projects"
                className="text-foreground underline underline-offset-4"
              >
                Create a project
              </Link>{' '}
              before adding releases.
            </p>
          )}
          <Button onClick={releaseDialog.openNew} disabled={!hasProjects}>
            <Plus />
            New release
          </Button>
        </div>
        <DataTable
          rows={releases}
          columns={columns}
          emptyMessage="You don't have any releases yet."
        />
      </div>
      <ReleaseDialog
        open={releaseDialog.open}
        onOpenChange={releaseDialog.onOpenChange}
        release={releaseDialog.item}
        projectOptions={projectOptions}
      />
      <ChecksDialog
        open={checksDialog.open}
        onOpenChange={checksDialog.onOpenChange}
        release={checksDialog.item}
      />
      <ConfirmDeleteDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title={`Delete ${toDelete?.versionTag ?? 'release'}?`}
        description="Its files, checks and supported variants will be deleted too. Bugs found or fixed in it lose that link. This cannot be undone."
        successMessage="Release deleted."
        onConfirm={() => deleteRelease(toDelete?.id ?? '')}
      />
    </>
  )
}

export { PageContent }
