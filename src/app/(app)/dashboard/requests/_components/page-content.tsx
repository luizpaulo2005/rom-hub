'use client'

import { Plus, X } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

import { cancelBugReport } from '@/actions/bug-reports'
import { cancelDeviceRequest } from '@/actions/device-requests'
import { cancelMaintainerRequest } from '@/actions/maintainer-requests'
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import {
  BugReportStatusBadge,
  DeviceRequestStatusBadge,
} from '@/components/status-badges'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDialog } from '@/hooks/use-dialog'
import { formatDate } from '@/lib/date'

import type {
  MaintainerRequestRow,
  RequestRow,
  Requests,
  SentReportRow,
} from '../_lib/queries'
import { MaintainerRequestDialog } from './maintainer-request-dialog'
import { RequestDialog } from './request-dialog'

// resultado da triagem do dono do project
const ReportAnswer = ({ status, bug, rejectionReason }: SentReportRow) => {
  if (status === 'pending') {
    return <span className="text-muted-foreground">Waiting for triage</span>
  }

  if (status === 'rejected') {
    return (
      <span className="text-muted-foreground whitespace-normal">
        {rejectionReason}
      </span>
    )
  }

  if (!bug) return <span className="text-muted-foreground">—</span>

  // correção em release draft não aparece, como na página pública
  const fixedIn = bug.fixedIn?.status === 'published' ? bug.fixedIn : null

  return (
    <div className="flex flex-col gap-0.5 whitespace-normal">
      <span>
        {status === 'duplicate' ? 'Already known as ' : 'Tracked as '}
        <span className="font-medium">{bug.title}</span>
      </span>
      {fixedIn && (
        <span className="text-muted-foreground text-xs">
          Fixed in <span className="font-mono">{fixedIn.versionTag}</span>
        </span>
      )}
    </div>
  )
}

// a release só vira link enquanto continua pública
const ReportRelease = ({ release }: SentReportRow) => {
  const { project, versionTag } = release
  const label = (
    <>
      {project.name} · <span className="font-mono">{versionTag}</span>
    </>
  )

  if (project.visibility !== 'public' || release.status !== 'published') {
    return <span className="text-muted-foreground text-xs">{label}</span>
  }

  return (
    <Link
      href={`/projects/${project.slug}/${encodeURIComponent(versionTag)}`}
      className="text-muted-foreground hover:text-foreground text-xs underline-offset-4 hover:underline"
    >
      {label}
    </Link>
  )
}

// resposta do admin; no aceite com device ligado, o link para a página dele
const Answer = ({ status, response, device }: RequestRow) => {
  const deviceLink = device?.approvalStatus === 'approved' && (
    <Link
      href={`/devices/${device.codename}`}
      className="font-medium underline-offset-4 hover:underline"
    >
      {device.marketName}
    </Link>
  )

  if (status === 'pending') {
    return <span className="text-muted-foreground">Waiting for review</span>
  }

  if (!response && !deviceLink) {
    return <span className="text-muted-foreground">—</span>
  }

  return (
    <div className="flex flex-col gap-0.5 whitespace-normal">
      {deviceLink && <span>Added as {deviceLink}</span>}
      {response && <span className="text-muted-foreground">{response}</span>}
    </div>
  )
}

// no aceite sem recado, avisa o que mudou
const MaintainerAnswer = ({ status, response }: MaintainerRequestRow) => {
  if (status === 'pending') {
    return <span className="text-muted-foreground">Waiting for review</span>
  }

  if (!response) {
    return (
      <span className="text-muted-foreground">
        {status === 'accepted' ? 'You are now a maintainer' : '—'}
      </span>
    )
  }

  return (
    <span className="text-muted-foreground whitespace-normal">{response}</span>
  )
}

const tabs = ['devices', 'reports', 'maintainer'] as const

type PageContentProps = Requests & { canRequestMaintainer: boolean }

const PageContent = ({
  requests,
  reports,
  maintainerRequests,
  canRequestMaintainer,
}: PageContentProps) => {
  const requestDialog = useDialog()
  const cancelDialog = useDialog<RequestRow>()
  const cancelReportDialog = useDialog<SentReportRow>()
  const maintainerDialog = useDialog()
  const cancelMaintainerDialog = useDialog<MaintainerRequestRow>()

  // a aba fica para quem pode pedir ou já tem histórico
  const showMaintainer = canRequestMaintainer || maintainerRequests.length > 0

  // ?tab=maintainer vem do menu do usuário; o key nas Tabs troca a aba quando
  // o link é seguido com a página já aberta
  const tabParam = useSearchParams().get('tab')
  const defaultTab =
    tabs.find(
      (tab) => tab === tabParam && (tab !== 'maintainer' || showMaintainer),
    ) ?? 'devices'
  const hasPendingMaintainer = maintainerRequests.some(
    ({ status }) => status === 'pending',
  )

  const maintainerColumns: DataTableColumn<MaintainerRequestRow>[] = [
    {
      header: 'Message',
      cell: ({ message }) => (
        <span className="line-clamp-2 whitespace-normal">
          {message ?? <span className="text-muted-foreground">—</span>}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: ({ status }) => <DeviceRequestStatusBadge status={status} />,
    },
    {
      header: 'Answer',
      cell: (request) => <MaintainerAnswer {...request} />,
    },
    {
      header: 'Requested',
      cell: ({ createdAt }) => formatDate(createdAt),
      className: 'text-muted-foreground',
    },
    {
      header: 'Actions',
      srOnlyHeader: true,
      cell: (request) =>
        request.status === 'pending' && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Cancel maintainer request"
            onClick={() => cancelMaintainerDialog.openWith(request)}
          >
            <X />
          </Button>
        ),
    },
  ]

  const reportColumns: DataTableColumn<SentReportRow>[] = [
    {
      header: 'Bug',
      cell: (report) => (
        <div className="flex flex-col">
          <span className="font-medium whitespace-normal">{report.title}</span>
          <ReportRelease {...report} />
          {report.fromComment && (
            <span className="text-muted-foreground text-xs">
              From your comment
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Status',
      cell: ({ status }) => <BugReportStatusBadge status={status} />,
    },
    { header: 'Answer', cell: (report) => <ReportAnswer {...report} /> },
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
            variant="ghost"
            size="icon-sm"
            aria-label={`Cancel report ${report.title}`}
            onClick={() => cancelReportDialog.openWith(report)}
          >
            <X />
          </Button>
        ),
    },
  ]

  const columns: DataTableColumn<RequestRow>[] = [
    {
      header: 'Device',
      cell: ({ model, codename }) => (
        <div className="flex flex-col">
          <span className="font-medium whitespace-normal">{model}</span>
          {codename && (
            <span className="text-muted-foreground font-mono text-xs">
              {codename}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Status',
      cell: ({ status }) => <DeviceRequestStatusBadge status={status} />,
    },
    { header: 'Answer', cell: (request) => <Answer {...request} /> },
    {
      header: 'Requested',
      cell: ({ createdAt }) => formatDate(createdAt),
      className: 'text-muted-foreground',
    },
    {
      header: 'Actions',
      srOnlyHeader: true,
      cell: (request) =>
        request.status === 'pending' && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Cancel request for ${request.model}`}
            onClick={() => cancelDialog.openWith(request)}
          >
            <X />
          </Button>
        ),
    },
  ]

  const toCancel = cancelDialog.item
  const reportToCancel = cancelReportDialog.item

  return (
    <>
      <Tabs key={defaultTab} defaultValue={defaultTab}>
        <TabsList>
          <TabsTrigger value="devices">
            Devices
            <span className="text-muted-foreground tabular-nums">
              {requests.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="reports">
            Bug reports
            <span className="text-muted-foreground tabular-nums">
              {reports.length}
            </span>
          </TabsTrigger>
          {showMaintainer && (
            <TabsTrigger value="maintainer">
              Maintainer
              <span className="text-muted-foreground tabular-nums">
                {maintainerRequests.length}
              </span>
            </TabsTrigger>
          )}
        </TabsList>
        <TabsContent value="devices" className="flex flex-col gap-4">
          <div className="flex justify-end">
            <Button onClick={requestDialog.openNew}>
              <Plus />
              Request a device
            </Button>
          </div>
          <DataTable
            rows={requests}
            columns={columns}
            emptyMessage="You haven't requested any devices yet."
          />
        </TabsContent>
        <TabsContent value="reports">
          <DataTable
            rows={reports}
            columns={reportColumns}
            emptyMessage="You haven't reported any bugs yet. Use Report a bug on a release page."
          />
        </TabsContent>
        {showMaintainer && (
          <TabsContent value="maintainer" className="flex flex-col gap-4">
            {canRequestMaintainer && !hasPendingMaintainer && (
              <div className="flex justify-end">
                <Button onClick={maintainerDialog.openNew}>
                  <Plus />
                  Become a maintainer
                </Button>
              </div>
            )}
            <DataTable
              rows={maintainerRequests}
              columns={maintainerColumns}
              emptyMessage="Maintainers publish their own projects and releases. Ask for access and an admin will review it."
            />
          </TabsContent>
        )}
      </Tabs>
      <MaintainerRequestDialog
        open={maintainerDialog.open}
        onOpenChange={maintainerDialog.onOpenChange}
      />
      <ConfirmDeleteDialog
        open={cancelMaintainerDialog.open}
        onOpenChange={cancelMaintainerDialog.onOpenChange}
        title="Cancel this request?"
        description="Your request to become a maintainer will be removed."
        successMessage="Request canceled."
        onConfirm={() =>
          cancelMaintainerRequest(cancelMaintainerDialog.item?.id ?? '')}
      />
      <ConfirmDeleteDialog
        open={cancelReportDialog.open}
        onOpenChange={cancelReportDialog.onOpenChange}
        title="Cancel this report?"
        description={`Your report "${reportToCancel?.title ?? ''}" will be removed.`}
        successMessage="Report canceled."
        onConfirm={() => cancelBugReport(reportToCancel?.id ?? '')}
      />
      <RequestDialog
        open={requestDialog.open}
        onOpenChange={requestDialog.onOpenChange}
      />
      <ConfirmDeleteDialog
        open={cancelDialog.open}
        onOpenChange={cancelDialog.onOpenChange}
        title="Cancel this request?"
        description={`Your request for "${toCancel?.model ?? ''}" will be removed.`}
        successMessage="Request canceled."
        onConfirm={() => cancelDeviceRequest(toCancel?.id ?? '')}
      />
    </>
  )
}

export { PageContent }
