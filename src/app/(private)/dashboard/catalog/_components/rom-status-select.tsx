'use client'

import { setRomStatus } from '@/actions/roms'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { type RomStatus, romStatuses } from '@/db/schema'
import { useActionMutation } from '@/hooks/use-action-mutation'

const statusLabels: Record<RomStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  discontinued: 'Discontinued',
}

const statusItems = romStatuses.map((value) => ({
  value,
  label: statusLabels[value],
}))

type RomStatusSelectProps = {
  romId: string
  romName: string
  status: RomStatus
}

// muda o status direto na tabela; enquanto salva, mostra o valor escolhido
// (variables da mutation) e volta ao do servidor se der erro
const RomStatusSelect = ({ romId, romName, status }: RomStatusSelectProps) => {
  const { mutate, isPending, variables } = useActionMutation({
    action: (next: RomStatus) => setRomStatus(romId, next),
    successMessage: `${romName} status updated.`,
  })

  const value = isPending && variables ? variables : status

  return (
    <Select
      items={statusItems}
      value={value}
      onValueChange={(next) => next && next !== status && mutate(next)}
      disabled={isPending}
    >
      <SelectTrigger
        size="sm"
        className="w-36"
        aria-label={`Status of ${romName}`}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {statusItems.map(({ value, label }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export { RomStatusSelect }
