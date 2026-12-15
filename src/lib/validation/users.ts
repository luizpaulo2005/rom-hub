import { z } from 'zod'

import { userRoles } from '@/auth/roles'

const roleFormSchema = z.object({
  role: z.enum(userRoles, { error: 'Select a role' }),
})

type RoleFormInput = z.input<typeof roleFormSchema>

export { type RoleFormInput, roleFormSchema }
