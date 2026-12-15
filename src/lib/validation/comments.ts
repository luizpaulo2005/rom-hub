import { createInsertSchema } from 'drizzle-orm/zod'
import { z } from 'zod'

import { comments } from '@/db/schema'

import { requiredText } from './fields'

const commentFormSchema = createInsertSchema(comments, {
  body: requiredText('Comment', 5000),
}).pick({ body: true })

// comentário novo: a thread (project, e release quando é a de uma release) e
// o comentário raiz quando é resposta
const newCommentSchema = createInsertSchema(comments, {
  body: requiredText('Comment', 5000),
  projectId: z.uuid(),
  releaseId: z.uuid().nullable(),
  parentId: z.uuid().nullable(),
}).pick({ body: true, projectId: true, releaseId: true, parentId: true })

type CommentFormInput = z.input<typeof commentFormSchema>
type NewCommentInput = z.input<typeof newCommentSchema>

export {
  type CommentFormInput,
  commentFormSchema,
  type NewCommentInput,
  newCommentSchema,
}
