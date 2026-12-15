import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: ReactNode
  description?: ReactNode
  // badges ou ações ao lado do título
  aside?: ReactNode
}

const PageHeader = ({ title, description, aside }: PageHeaderProps) => (
  <div className="mb-8 flex flex-col gap-1">
    <div className="flex flex-wrap items-center gap-3">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {aside}
    </div>
    {description && (
      <p className="text-muted-foreground text-sm">{description}</p>
    )}
  </div>
)

export { PageHeader }
