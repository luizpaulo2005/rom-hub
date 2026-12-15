import { z } from 'zod'

import { noticeSeverities } from '@/db/schema'
import { fromDateTimeInput, toDateTimeInput } from '@/lib/date'

import { requiredText } from './fields'

// <input type="datetime-local">: 'YYYY-MM-DDTHH:mm' no fuso do site. O
// dayjs não recusa data impossível (mês 13 vira o ano seguinte), então a
// data só vale se volta igual ao que foi digitado
const dateTimeInput = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/, {
    error: 'Enter a date and time',
  })
  .refine(
    (value) => toDateTimeInput(fromDateTimeInput(value)) === value.slice(0, 16),
    { error: 'Enter a valid date' },
  )
  .transform(fromDateTimeInput)

const noticeFormSchema = z
  .object({
    title: requiredText('Title', 150),
    body: z
      .string()
      .trim()
      .max(5000, { error: 'Message must have at most 5000 characters' }),
    severity: z.enum(noticeSeverities),
    startsAt: dateTimeInput,
    // '' = sem fim, até ser encerrado
    endsAt: z.union([z.literal('').transform(() => null), dateTimeInput]),
    pinned: z.boolean(),
  })
  .refine(({ startsAt, endsAt }) => !endsAt || endsAt > startsAt, {
    path: ['endsAt'],
    error: 'Must be after the start',
  })

type NoticeFormInput = z.input<typeof noticeFormSchema>

export { type NoticeFormInput, noticeFormSchema }
