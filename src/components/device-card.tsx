import { Smartphone } from 'lucide-react'
import Link from 'next/link'

import { Badge } from '@/components/ui/badge'

type DeviceCardProps = {
  codename: string
  marketName: string
  brandName?: string
  // tem project público ativo ou em beta
  supported: boolean
}

const DeviceCard = ({
  codename,
  marketName,
  brandName,
  supported,
}: DeviceCardProps) => (
  <Link
    href={`/devices/${codename}`}
    className="ring-foreground/10 hover:bg-muted/50 flex flex-col gap-2 rounded-xl p-4 ring-1 transition-colors"
  >
    <div className="flex items-start justify-between gap-2">
      <Smartphone className="text-muted-foreground size-4" />
      {supported && <Badge variant="secondary">Supported</Badge>}
    </div>
    <span className="font-medium">
      {brandName && (
        <span className="text-muted-foreground">{brandName} </span>
      )}
      {marketName}
    </span>
    <span className="text-muted-foreground font-mono text-sm">{codename}</span>
  </Link>
)

export { DeviceCard }
