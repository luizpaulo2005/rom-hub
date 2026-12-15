import { z } from 'zod'

import { optionalText } from './fields'

const maintainerRequestFormSchema = z.object({
  message: optionalText(1000),
})

// um form só para aceitar e recusar: o recado é opcional no aceite e
// obrigatório na recusa (a action de recusa usa o rejectRequestFormSchema)
const maintainerReviewFormSchema = z.object({
  response: optionalText(500),
})

type MaintainerRequestFormInput = z.input<typeof maintainerRequestFormSchema>
type MaintainerReviewFormInput = z.input<typeof maintainerReviewFormSchema>

export {
  type MaintainerRequestFormInput,
  maintainerRequestFormSchema,
  type MaintainerReviewFormInput,
  maintainerReviewFormSchema,
}
