import { EmptyState } from '@/components/empty-state'
import { MarkdownContent } from '@/components/markdown'
import { SeverityBadge } from '@/components/status-badges'
import type { BugSeverity, ReleaseStatus } from '@/db/schema'

type Bug = {
  id: string
  title: string
  description: string
  severity: BugSeverity
  fixedIn: { versionTag: string; status: ReleaseStatus } | null
}

type BugListProps = {
  bugs: Bug[]
  emptyMessage: string
  // nos abertos, diz em qual release saiu a correção; release em draft não
  // aparece, para não vazar a tag antes da publicação
  showFixedIn?: boolean
}

// a descrição fica num <details>: a lista continua curta e abre sem JS
const BugList = ({ bugs, emptyMessage, showFixedIn }: BugListProps) => {
  if (bugs.length === 0) return <EmptyState>{emptyMessage}</EmptyState>

  return (
    <ul className="ring-foreground/10 divide-y rounded-xl ring-1">
      {bugs.map(({ id, title, description, severity, fixedIn }) => (
        <li key={id}>
          <details className="group p-4 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-3">
              <SeverityBadge severity={severity} />
              <span className="flex-1 text-sm font-medium">{title}</span>
              {showFixedIn && fixedIn?.status === 'published' && (
                <span className="text-muted-foreground text-xs">
                  fixed in{' '}
                  <span className="font-mono">{fixedIn.versionTag}</span>
                </span>
              )}
            </summary>
            <div className="mt-3 pl-1">
              {description ? (
                <MarkdownContent>{description}</MarkdownContent>
              ) : (
                <p className="text-muted-foreground text-sm">
                  No description.
                </p>
              )}
            </div>
          </details>
        </li>
      ))}
    </ul>
  )
}

export { BugList }
