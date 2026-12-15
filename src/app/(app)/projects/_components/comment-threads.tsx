'use client'

import { Bug, Pencil, Reply, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { trackCommentAsBug } from '@/actions/bugs'
import { createComment, deleteComment, updateComment } from '@/actions/comments'
import { BugDialog } from '@/app/(app)/dashboard/bugs/_components/bug-dialog'
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog'
import { EmptyState } from '@/components/empty-state'
import { MarkdownContent } from '@/components/markdown'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { useDialog } from '@/hooks/use-dialog'
import { formatDateTime, formatRelative } from '@/lib/date'
import { submitterLabel } from '@/lib/submitter-label'

import type { CommentThread, TrackOptions } from '../_lib/comments'
import { CommentForm } from './comment-form'

type CommentItem = CommentThread['replies'][number]

// quem está vendo: canModerate = dono do project ou comment:moderate
type Viewer = { id: string; isOwner: boolean; canModerate: boolean } | null

// título sugerido do bug: a primeira linha do comentário, sem a marcação de
// título, citação ou lista do markdown
const suggestedTitle = (body: string) =>
  (body.split('\n').find((line) => line.trim()) ?? '')
    .replace(/^[\s#>*-]+/, '')
    .trim()
    .slice(0, 150)

type CommentViewProps = {
  comment: CommentItem
  ownerId: string
  viewer: Viewer
  editing: boolean
  onEdit: () => void
  onEditDone: () => void
  onDelete: () => void
  // só nos comentários raiz
  onReply?: () => void
  // só para o dono, na thread da release, em comentário ainda não rastreado
  onTrack?: () => void
}

const CommentView = ({
  comment,
  ownerId,
  viewer,
  editing,
  onEdit,
  onEditDone,
  onDelete,
  onReply,
  onTrack,
}: CommentViewProps) => {
  const {
    id,
    author,
    authorId,
    body,
    editedAt,
    deletedAt,
    createdAt,
    trackedBug,
  } = comment

  if (deletedAt) {
    return (
      <p className="text-muted-foreground text-sm italic">
        This comment was deleted.
      </p>
    )
  }

  const isAuthor = !!viewer && viewer.id === authorId
  const canDelete = isAuthor || !!viewer?.canModerate

  return (
    <article id={`comment-${id}`} className="flex scroll-mt-6 flex-col gap-2">
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <span className="font-medium">{submitterLabel(author)}</span>
        {authorId === ownerId && <Badge variant="outline">Maintainer</Badge>}
        <time
          dateTime={createdAt.toISOString()}
          title={formatDateTime(createdAt)}
          className="text-muted-foreground text-xs"
          suppressHydrationWarning
        >
          {formatRelative(createdAt)}
        </time>
        {editedAt && (
          <span
            title={`Edited ${formatDateTime(editedAt)}`}
            className="text-muted-foreground text-xs"
          >
            · edited
          </span>
        )}
        {trackedBug && (
          <Badge variant="secondary">
            <Bug />
            Tracked as bug
          </Badge>
        )}
      </header>
      {editing ? (
        <CommentForm
          action={(input) => updateComment(id, input)}
          submitLabel="Save"
          successMessage="Comment updated."
          placeholder="Edit your comment"
          defaultValue={body}
          autoFocus
          onDone={onEditDone}
          onCancel={onEditDone}
        />
      ) : (
        <MarkdownContent>{body}</MarkdownContent>
      )}
      {!editing && viewer && (
        <div className="-ml-2 flex flex-wrap gap-1">
          {onReply && (
            <Button variant="ghost" size="xs" onClick={onReply}>
              <Reply />
              Reply
            </Button>
          )}
          {isAuthor && (
            <Button variant="ghost" size="xs" onClick={onEdit}>
              <Pencil />
              Edit
            </Button>
          )}
          {canDelete && (
            <Button variant="ghost" size="xs" onClick={onDelete}>
              <Trash2 />
              Delete
            </Button>
          )}
          {onTrack && (
            <Button variant="ghost" size="xs" onClick={onTrack}>
              <Bug />
              Track as bug
            </Button>
          )}
        </div>
      )}
    </article>
  )
}

type CommentThreadsProps = {
  threads: CommentThread[]
  viewer: Viewer
  ownerId: string
  projectId: string
  releaseId: string | null
  // project e releases para o "Track as bug"; null quando não se aplica
  trackOptions: TrackOptions | null
}

const CommentThreads = ({
  threads,
  viewer,
  ownerId,
  projectId,
  releaseId,
  trackOptions,
}: CommentThreadsProps) => {
  // um formulário inline por vez: resposta a uma raiz ou edição de um comentário
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const deleteDialog = useDialog<string>()
  const trackDialog = useDialog<CommentItem>()
  const toTrack = trackDialog.item

  const viewProps = (comment: CommentItem) => ({
    comment,
    ownerId,
    viewer,
    editing: editing === comment.id,
    onEdit: () => {
      setReplyingTo(null)
      setEditing(comment.id)
    },
    onEditDone: () => setEditing(null),
    onDelete: () => deleteDialog.openWith(comment.id),
    onTrack:
      trackOptions && !comment.trackedBug
        ? () => trackDialog.openWith(comment)
        : undefined,
  })

  return (
    <div className="flex flex-col gap-4">
      {threads.length > 0 ? (
        <ol className="flex flex-col gap-4">
          {threads.map(({ replies, ...root }) => (
            <li
              key={root.id}
              className="ring-foreground/10 flex flex-col rounded-xl ring-1"
            >
              <div className="p-4">
                <CommentView
                  {...viewProps(root)}
                  onReply={
                    root.deletedAt
                      ? undefined
                      : () => {
                          setEditing(null)
                          setReplyingTo(root.id)
                        }
                  }
                />
              </div>
              {replies.length > 0 && (
                <ol className="flex flex-col border-t">
                  {replies.map((reply) => (
                    <li key={reply.id} className="p-4 pl-8 not-first:border-t">
                      <CommentView {...viewProps(reply)} />
                    </li>
                  ))}
                </ol>
              )}
              {replyingTo === root.id && (
                <div className="border-t p-4 pl-8">
                  <CommentForm
                    action={(input) =>
                      createComment({
                        ...input,
                        projectId,
                        releaseId,
                        parentId: root.id,
                      })}
                    submitLabel="Reply"
                    successMessage="Reply posted."
                    placeholder="Write a reply"
                    autoFocus
                    onDone={() => setReplyingTo(null)}
                    onCancel={() => setReplyingTo(null)}
                  />
                </div>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState>No comments yet. Start the discussion.</EmptyState>
      )}
      {viewer ? (
        <CommentForm
          action={(input) =>
            createComment({ ...input, projectId, releaseId, parentId: null })}
          submitLabel="Comment"
          successMessage="Comment posted."
          placeholder="Leave a comment"
        />
      ) : (
        <div className="ring-foreground/10 flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 ring-1">
          <p className="text-muted-foreground text-sm">
            Sign in to join the discussion.
          </p>
          <Link
            href="/sign-in"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            Sign in
          </Link>
        </div>
      )}
      <ConfirmDeleteDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title="Delete this comment?"
        description="Its text will be removed for everyone. Replies stay in the thread."
        successMessage="Comment deleted."
        onConfirm={() => deleteComment(deleteDialog.item ?? '')}
      />
      {trackOptions && releaseId && (
        <BugDialog
          open={trackDialog.open}
          onOpenChange={trackDialog.onOpenChange}
          projectOptions={trackOptions}
          title="Track as bug"
          description={`From a comment by ${submitterLabel(toTrack?.author ?? null)}. It will show as the reporter of the bug.`}
          source={{
            initial: {
              projectId,
              title: suggestedTitle(toTrack?.body ?? ''),
              description: toTrack?.body ?? '',
              foundInId: releaseId,
            },
            action: (data) => trackCommentAsBug(toTrack?.id ?? '', data),
            submitLabel: 'Add bug',
            successMessage: 'Comment tracked as a bug.',
          }}
        />
      )}
    </div>
  )
}

export { CommentThreads, type Viewer }
