'use client'

import { Pencil, Plus, Trash2 } from 'lucide-react'

import { deleteProject } from '@/actions/projects'
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { ProjectStatus } from '@/db/schema'
import { useDialog } from '@/hooks/use-dialog'

import { statusLabels, visibilityLabels } from '../_lib/labels'
import type { ProjectRow, Projects } from '../_lib/queries'
import { ProjectDialog } from './project-dialog'

const statusVariants: Record<
  ProjectStatus,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  active: 'default',
  beta: 'secondary',
  paused: 'outline',
  discontinued: 'destructive',
}

const PageContent = ({ projects, deviceOptions, romOptions }: Projects) => {
  const projectDialog = useDialog<ProjectRow>()
  const deleteDialog = useDialog<ProjectRow>()

  const columns: DataTableColumn<ProjectRow>[] = [
    {
      header: 'Project',
      cell: ({ name, slug }) => (
        <div className="flex flex-col">
          <span className="font-medium">{name}</span>
          <span className="text-muted-foreground font-mono text-xs">
            {slug}
          </span>
        </div>
      ),
    },
    {
      header: 'Device',
      cell: ({ device }) => (
        <div className="flex flex-col">
          <span>{device.marketName}</span>
          <span className="text-muted-foreground font-mono text-xs">
            {device.codename}
          </span>
        </div>
      ),
    },
    { header: 'ROM', cell: ({ rom }) => rom.name },
    {
      header: 'Status',
      cell: ({ status }) => (
        <Badge variant={statusVariants[status]}>{statusLabels[status]}</Badge>
      ),
    },
    {
      header: 'Visibility',
      cell: ({ visibility }) => visibilityLabels[visibility],
      className: 'text-muted-foreground',
    },
    {
      header: 'Releases',
      cell: ({ releases }) => releases.length,
      className: 'tabular-nums',
    },
    {
      header: 'Actions',
      srOnlyHeader: true,
      cell: (project) => (
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${project.name}`}
            onClick={() => projectDialog.openWith(project)}
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${project.name}`}
            onClick={() => deleteDialog.openWith(project)}
          >
            <Trash2 />
          </Button>
        </div>
      ),
    },
  ]

  const toDelete = deleteDialog.item
  const releaseCount = toDelete?.releases.length ?? 0

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex justify-end">
          <Button onClick={projectDialog.openNew}>
            <Plus />
            New project
          </Button>
        </div>
        <DataTable
          rows={projects}
          columns={columns}
          emptyMessage="You don't have any projects yet."
        />
      </div>
      <ProjectDialog
        open={projectDialog.open}
        onOpenChange={projectDialog.onOpenChange}
        project={projectDialog.item}
        deviceOptions={deviceOptions}
        romOptions={romOptions}
      />
      <ConfirmDeleteDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title={`Delete ${toDelete?.name ?? 'project'}?`}
        description={
          releaseCount
            ? `Its ${releaseCount} release${releaseCount > 1 ? 's' : ''} will be deleted too. This cannot be undone.`
            : 'This cannot be undone.'
        }
        successMessage="Project deleted."
        onConfirm={() => deleteProject(toDelete?.id ?? '')}
      />
    </>
  )
}

export { PageContent }
