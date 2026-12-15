import { TriangleAlert } from 'lucide-react'

// regra 7: project descontinuado avisa no topo, as releases seguem visíveis
const DiscontinuedNotice = () => (
  <div
    role="note"
    className="border-destructive/30 bg-destructive/5 mb-8 flex items-start gap-3 rounded-xl border p-4 text-sm"
  >
    <TriangleAlert className="text-destructive mt-0.5 size-4 shrink-0" />
    <p>
      <span className="font-medium">This project is discontinued.</span>{' '}
      <span className="text-muted-foreground">
        Its releases stay available, but no new builds or fixes are expected.
      </span>
    </p>
  </div>
)

export { DiscontinuedNotice }
