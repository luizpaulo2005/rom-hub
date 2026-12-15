'use client'

import { Pencil, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'

import { deleteBug } from '@/actions/bugs'
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { BugReportStatusBadge, SeverityBadge } from '@/components/status-badges'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDialog } from '@/hooks/use-dialog'
import { bugReporter } from '@/lib/bug-origin'
import { formatDate } from '@/lib/date'
import { submitterLabel } from '@/lib/submitter-label'

import type { BugRow, Bugs, ReportRow } from '../_lib/queries'
import { BugDialog } from './bug-dialog'
import { ReportReviewDialog } from './report-review-dialog'

// resultado da triagem, do ponto de vista do dono
const ReportOutcome = ({ status, bug, rejectionReason }: ReportRow) => {
  if (status === 'pending') {
    return <span className="text-muted-foreground">—</span>
  }

  if (status === 'rejected') {
    return (
      <span className="text-muted-foreground whitespace-normal">
        {rejectionReason}
      </span>
    )
  }

  if (!bug) return <span className="text-muted-foreground">Bug deleted</span>

  return (
    <span className="whitespace-normal">
      {status === 'duplicate' ? 'Duplicate of ' : 'Added as '}
      <span className="font-medium">{bug.title}</span>
    </span>
  )
}

const PageContent = ({ bugs, projectOptions, reports }: Bugs) => {
  const bugDialog = useDialog<BugRow>()
  const deleteDialog = useDialog<BugRow>()
  const reportDialog = useDialog<ReportRow>()

  const columns: DataTableColumn<BugRow>[] = [
    {
      header: 'Bug',
      cell: (bug) => {
        const reporter = bugReporter(bug)

        return (
          <div className="flex flex-col">
            <span className="font-medium whitespace-normal">{bug.title}</span>
            <span className="text-muted-foreground text-xs">
              {bug.project.name}
              {reporter && ` · reported by ${reporter}`}
            </span>
          </div>
        )
      },
    },
    {
      header: 'Severity',
      cell: ({ severity }) => <SeverityBadge severity={severity} />,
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

  const reportColumns: DataTableColumn<ReportRow>[] = [
    {
      header: 'Report',
      cell: ({ title, release }) => (
        <div className="flex flex-col">
          <span className="font-medium whitespace-normal">{title}</span>
          <span className="text-muted-foreground text-xs">
            {release.project.name} ·{' '}
            <span className="font-mono">{release.versionTag}</span>
          </span>
        </div>
      ),
    },
    {
      header: 'Reporter',
      cell: ({ reporter }) => submitterLabel(reporter),
    },
    {
      header: 'Status',
      cell: ({ status }) => <BugReportStatusBadge status={status} />,
    },
    { header: 'Outcome', cell: (report) => <ReportOutcome {...report} /> },
    {
      header: 'Sent',
      cell: ({ createdAt }) => formatDate(createdAt),
      className: 'text-muted-foreground',
    },
    {
      header: 'Actions',
      srOnlyHeader: true,
      cell: (report) =>
        report.status === 'pending' && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => reportDialog.openWith(report)}
          >
            Review
          </Button>
        ),
    },
  ]

  const hasReleases = projectOptions.some(({ releases }) => releases.length)
  const pendingReports = reports.filter(
    ({ status }) => status === 'pending',
  ).length
  const toDelete = deleteDialog.item

  return (
    <>
      <Tabs defaultValue="bugs">
        <TabsList>
          <TabsTrigger value="bugs">
            Bugs
            <span className="text-muted-foreground tabular-nums">
              {bugs.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="reports">
            Reports
            <span className="text-muted-foreground tabular-nums">
              {pendingReports}
            </span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="bugs" className="flex flex-col gap-4">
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
        </TabsContent>
        <TabsContent value="reports">
          <DataTable
            rows={reports}
            columns={reportColumns}
            emptyMessage="No bug reports on your releases yet."
          />
        </TabsContent>
      </Tabs>
      <ReportReviewDialog
        open={reportDialog.open}
        onOpenChange={reportDialog.onOpenChange}
        report={reportDialog.item}
        bugs={bugs}
        projectOptions={projectOptions}
      />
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
