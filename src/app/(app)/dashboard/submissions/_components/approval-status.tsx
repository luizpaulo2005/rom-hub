import { Badge } from '@/components/ui/badge'
import type { ApprovalStatus as Status } from '@/db/schema'

const badges: Record<
  Status,
  { label: string; variant: 'secondary' | 'outline' | 'destructive' }
> = {
  pending: { label: 'Pending', variant: 'secondary' },
  approved: { label: 'Approved', variant: 'outline' },
  rejected: { label: 'Rejected', variant: 'destructive' },
}

type ApprovalStatusProps = {
  status: Status
  rejectionReason?: string | null
}

// badge do status; quando rejeitado, mostra o motivo logo abaixo
const ApprovalStatus = ({ status, rejectionReason }: ApprovalStatusProps) => {
  const { label, variant } = badges[status]

  return (
    <div className="flex flex-col items-start gap-1">
      <Badge variant={variant}>{label}</Badge>
      {status === 'rejected' && rejectionReason && (
        <p className="text-muted-foreground max-w-64 text-xs whitespace-normal">
          {rejectionReason}
        </p>
      )}
    </div>
  )
}

export { ApprovalStatus }
