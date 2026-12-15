import { getSession, hasPermission } from '@/auth/permission'
import { Section } from '@/components/section'

import { getThread, getTrackOptions } from '../_lib/comments'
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

  const isOwner = session?.user.id === ownerId

  const viewer: Viewer = session && {
    id: session.user.id,
    isOwner,
    canModerate:
      isOwner ||
      (await hasPermission(session.user.role, { comment: ['moderate'] })),
  }

  // "Track as bug" só na thread de uma release, para o dono do project
  const trackOptions =
    isOwner && releaseId ? await getTrackOptions(projectId) : null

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
          trackOptions={trackOptions}
        />
      </Section>
    </div>
  )
}

export { Discussion }
