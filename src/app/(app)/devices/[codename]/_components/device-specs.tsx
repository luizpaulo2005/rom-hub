import type { Spec } from '@/db/schema'

// specs agrupadas por seção, na ordem em que foram cadastradas
const DeviceSpecs = ({ specs }: { specs: Spec[] }) => {
  const groups = new Map<string, Spec[]>()

  specs.forEach((spec) =>
    groups.set(spec.group, [...(groups.get(spec.group) ?? []), spec]),
  )

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {[...groups].map(([group, rows]) => (
        <div
          key={group}
          className="ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1"
        >
          <h3 className="text-sm font-medium">{group}</h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
            {rows.map(({ label, value }) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}

export { DeviceSpecs }
