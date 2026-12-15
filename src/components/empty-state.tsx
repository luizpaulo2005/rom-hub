import type { ReactNode } from 'react'

// card vazio, no mesmo estilo dos cards e tabelas
const EmptyState = ({ children }: { children: ReactNode }) => (
  <p className="text-muted-foreground ring-foreground/10 rounded-xl p-8 text-center text-sm ring-1">
    {children}
  </p>
)

export { EmptyState }
