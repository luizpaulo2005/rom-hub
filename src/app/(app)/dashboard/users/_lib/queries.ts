import { db } from '@/db'

// todas as contas, as mais antigas primeiro
// ponytail: lista inteira; buscar e paginar quando passar de algumas centenas
const getUsers = () =>
  db.query.user.findMany({
    columns: {
      id: true,
      name: true,
      username: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'asc' },
  })

type UserRow = Awaited<ReturnType<typeof getUsers>>[number]

export { getUsers, type UserRow }
