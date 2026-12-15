'use client'

import { UserCog } from 'lucide-react'

import { DataTable, type DataTableColumn } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useDialog } from '@/hooks/use-dialog'
import { formatDate } from '@/lib/date'
import { roleLabels } from '@/lib/labels'

import type { UserRow } from '../_lib/queries'
import { currentRole, RoleDialog } from './role-dialog'

const roleVariants = {
  user: 'outline',
  maintainer: 'secondary',
  admin: 'default',
} as const

type PageContentProps = {
  users: UserRow[]
  currentUserId: string
}

const PageContent = ({ users, currentUserId }: PageContentProps) => {
  const roleDialog = useDialog<UserRow>()

  const columns: DataTableColumn<UserRow>[] = [
    {
      header: 'User',
      cell: ({ id, name, username }) => (
        <div className="flex flex-col">
          <span className="flex items-center gap-2 font-medium">
            {name}
            {id === currentUserId && <Badge variant="outline">You</Badge>}
          </span>
          <span className="text-muted-foreground text-xs">
            {username ? `@${username}` : 'No username yet'}
          </span>
        </div>
      ),
    },
    {
      header: 'Email',
      cell: ({ email }) => email,
      className: 'text-muted-foreground',
    },
    {
      header: 'Role',
      cell: ({ role }) => {
        const value = currentRole(role)

        return <Badge variant={roleVariants[value]}>{roleLabels[value]}</Badge>
      },
    },
    {
      header: 'Joined',
      cell: ({ createdAt }) => formatDate(createdAt),
      className: 'text-muted-foreground',
    },
    {
      header: 'Actions',
      srOnlyHeader: true,
      // o próprio cargo não muda (o servidor também barra)
      cell: (user) =>
        user.id !== currentUserId && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Change role of ${user.name}`}
            title="Change role"
            onClick={() => roleDialog.openWith(user)}
          >
            <UserCog />
          </Button>
        ),
    },
  ]

  return (
    <>
      <DataTable rows={users} columns={columns} emptyMessage="No users yet." />
      <RoleDialog
        open={roleDialog.open}
        onOpenChange={roleDialog.onOpenChange}
        user={roleDialog.item}
      />
    </>
  )
}

export { PageContent }
