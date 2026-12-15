import { getSession, hasPermission } from '@/auth/permission'
import { Section } from '@/components/section'

import { getThread } from '../_lib/comments'
import { CommentThreads, type Viewer } from './comment-threads'

type DiscussionProps = {
  projectId: string
  // null = thread do project
  releaseId: string | null
  ownerId: string
  description: string
}

// thread de comentários das páginas públicas; #comments é o alvo do feed
const Discussion = async ({
  projectId,
  releaseId,
  ownerId,
  description,
}: DiscussionProps) => {
  const [{ threads, total }, session] = await Promise.all([
    getThread(projectId, releaseId),
    getSession(),
  ])

  const viewer: Viewer = session && {
    id: session.user.id,
    canModerate:
      session.user.id === ownerId ||
      (await hasPermission(session.user.role, { comment: ['moderate'] })),
  }

  const count = total === 1 ? '1 comment' : `${total} comments`

  return (
    <div id="comments" className="scroll-mt-6">
      <Section title="Discussion" description={`${description} · ${count}`}>
        <CommentThreads
          threads={threads}
          viewer={viewer}
          ownerId={ownerId}
          projectId={projectId}
          releaseId={releaseId}
        />
      </Section>
    </div>
  )
}

export { Discussion }
