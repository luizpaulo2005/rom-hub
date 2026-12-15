import type { ReactNode } from 'react'

type SectionProps = {
  title: string
  description?: string
  // botão ou link à direita do título
  action?: ReactNode
  children: ReactNode
}

// seção das páginas de detalhe: h2 + subtítulo muted
const Section = ({ title, description, action, children }: SectionProps) => (
  <section className="flex flex-col gap-4">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && (
          <p className="text-muted-foreground text-sm">{description}</p>
        )}
      </div>
      {action}
    </div>
    {children}
  </section>
)

export { Section }
