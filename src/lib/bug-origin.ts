import { submitterLabel } from './submitter-label'

type Author = { name: string; username: string | null } | null

type BugOrigin = {
  sourceComment: { author: Author } | null
  // só os reports accepted (no máximo um)
  reports: { reporter: Author }[]
}

// "Reported by": autor do comentário rastreado ou quem mandou o report
// aceito; null quando o próprio dono criou o bug
const bugReporter = ({ sourceComment, reports }: BugOrigin) => {
  if (sourceComment) return submitterLabel(sourceComment.author)
  if (reports.length > 0) return submitterLabel(reports[0].reporter)

  return null
}

// trecho das queries que carrega a origem
const bugOriginWith = {
  sourceComment: {
    columns: { id: true },
    with: { author: { columns: { name: true, username: true } } },
  },
  reports: {
    where: { status: 'accepted' },
    limit: 1,
    columns: { id: true },
    with: { reporter: { columns: { name: true, username: true } } },
  },
} as const

export { type BugOrigin, bugOriginWith, bugReporter }
