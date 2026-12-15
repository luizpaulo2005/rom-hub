'use client'

import { CircleStop, Pencil, Pin, Plus, Trash2 } from 'lucide-react'

import { deleteNotice, endNotice } from '@/actions/notices'
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { NoticeSeverityBadge } from '@/components/status-badges'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useActionMutation } from '@/hooks/use-action-mutation'
import { useDialog } from '@/hooks/use-dialog'
import { formatDateTime } from '@/lib/date'
import type { NoticeState } from '@/lib/notices'

import type { NoticeRow } from '../_lib/queries'
import { NoticeDialog } from './notice-dialog'

const stateLabels: Record<NoticeState, string> = {
  active: 'Active',
  scheduled: 'Scheduled',
  ended: 'Ended',
}

const stateVariants: Record<NoticeState, 'default' | 'outline' | 'secondary'> =
  {
    active: 'default',
    scheduled: 'outline',
    ended: 'secondary',
  }

const PageContent = ({ notices }: { notices: NoticeRow[] }) => {
  const noticeDialog = useDialog<NoticeRow>()
  const deleteDialog = useDialog<NoticeRow>()

  // encerrar é reversível (editando o fim), então vai sem confirmação
  const end = useActionMutation({
    action: endNotice,
    successMessage: 'Notice ended.',
  })

  const columns: DataTableColumn<NoticeRow>[] = [
    {
      header: 'Notice',
      cell: ({ title, pinned }) => (
        <span className="flex items-center gap-1.5 font-medium whitespace-normal">
          {pinned && (
            <Pin
              aria-label="Pinned"
              className="text-muted-foreground size-3.5 shrink-0"
            />
          )}
          {title}
        </span>
      ),
    },
    {
      header: 'Severity',
      cell: ({ severity }) => <NoticeSeverityBadge severity={severity} />,
    },
    {
      header: 'State',
      cell: ({ state }) => (
        <Badge variant={stateVariants[state]}>{stateLabels[state]}</Badge>
      ),
    },
    {
      header: 'Window',
      cell: ({ startsAt, endsAt }) => (
        <div className="flex flex-col text-xs">
          <span>{formatDateTime(startsAt)}</span>
          <span className="text-muted-foreground">
            {endsAt ? `until ${formatDateTime(endsAt)}` : 'no end'}
          </span>
        </div>
      ),
    },
    {
      header: 'Actions',
      srOnlyHeader: true,
      cell: (notice) => (
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${notice.title}`}
            onClick={() => noticeDialog.openWith(notice)}
          >
            <Pencil />
          </Button>
          {notice.state === 'active' && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`End ${notice.title} now`}
              title="End now"
              disabled={end.isPending}
              onClick={() => end.mutate(notice.id)}
            >
              <CircleStop />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${notice.title}`}
            onClick={() => deleteDialog.openWith(notice)}
          >
            <Trash2 />
          </Button>
        </div>
      ),
    },
  ]

  const toDelete = deleteDialog.item

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex justify-end">
          <Button onClick={noticeDialog.openNew}>
            <Plus />
            New notice
          </Button>
        </div>
        <DataTable
          rows={notices}
          columns={columns}
          emptyMessage="No notices yet."
        />
      </div>
      <NoticeDialog
        open={noticeDialog.open}
        onOpenChange={noticeDialog.onOpenChange}
        notice={noticeDialog.item}
      />
      <ConfirmDeleteDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title="Delete this notice?"
        description={`"${toDelete?.title ?? ''}" will be removed. To stop showing it but keep it here, end it instead.`}
        successMessage="Notice deleted."
        onConfirm={() => deleteNotice(toDelete?.id ?? '')}
      />
    </>
  )
}

export { PageContent }
