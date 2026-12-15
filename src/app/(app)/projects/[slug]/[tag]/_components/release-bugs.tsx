import { EmptyState } from '@/components/empty-state'
import { MarkdownContent } from '@/components/markdown'
import { SeverityBadge } from '@/components/status-badges'
import type { BugSeverity, ReleaseStatus } from '@/db/schema'
import { type BugOrigin, bugReporter } from '@/lib/bug-origin'
import { compareReleases, type OrderedRelease } from '@/lib/release-order'

import { MarkFixedButton } from './mark-fixed-dialog'

type Bug = BugOrigin & {
  id: string
  title: string
  description: string
  severity: BugSeverity
  foundIn: (OrderedRelease & { id: string }) | null
  fixedIn: { versionTag: string; status: ReleaseStatus } | null
}

type FixRelease = OrderedRelease & {
  id: string
  versionTag: string
  status: ReleaseStatus
}

type BugListProps = {
  bugs: Bug[]
  emptyMessage: string
  // nos abertos, diz em qual release saiu a correção; release em draft não
  // aparece, para não vazar a tag antes da publicação
  showFixedIn?: boolean
  // só para o dono: "Mark as fixed" nos bugs sem correção, com as releases
  // do project (drafts inclusive) e a da página como sugestão
  fix?: { releases: FixRelease[]; currentReleaseId: string }
}

// a descrição fica num <details>: a lista continua curta e abre sem JS
const BugList = ({ bugs, emptyMessage, showFixedIn, fix }: BugListProps) => {
  if (bugs.length === 0) return <EmptyState>{emptyMessage}</EmptyState>

  return (
    <ul className="ring-foreground/10 divide-y rounded-xl ring-1">
      {bugs.map((bug) => {
        const { id, title, description, severity, foundIn, fixedIn } = bug
        const reporter = bugReporter(bug)

        // a correção vem depois de onde o bug foi encontrado
        const fixReleases =
          fix && foundIn && !fixedIn
            ? fix.releases
              .filter((release) => compareReleases(release, foundIn) > 0)
              .map(({ id, versionTag, status }) => ({
                id,
                versionTag,
                status,
              }))
            : null

        return (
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
                {reporter && (
                  <p className="text-muted-foreground mt-3 text-xs">
                    Reported by {reporter}
                  </p>
                )}
                {fixReleases && fix && (
                  <div className="mt-3">
                    <MarkFixedButton
                      bugId={id}
                      bugTitle={title}
                      releases={fixReleases}
                      defaultReleaseId={
                        fixReleases.some(
                          ({ id }) => id === fix.currentReleaseId,
                        )
                          ? fix.currentReleaseId
                          : ''
                      }
                    />
                  </div>
                )}
              </div>
            </details>
          </li>
        )
      })}
    </ul>
  )
}

export { BugList }
