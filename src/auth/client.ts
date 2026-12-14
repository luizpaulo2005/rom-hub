import { adminClient, usernameClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'

import { ac } from './access-control'
import { roles } from './roles'

const authClient = createAuthClient({
  plugins: [usernameClient(), adminClient({ ac, roles })],
})

export { authClient }
