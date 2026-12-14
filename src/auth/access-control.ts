import { createAccessControl } from 'better-auth/plugins/access'

import { statement } from './permissions'

const ac = createAccessControl(statement)

export { ac }
