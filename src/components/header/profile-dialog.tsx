'use client'

import { authClient } from '@/auth/client'
import type { UserRole } from '@/auth/roles'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { formatDate } from '@/lib/date'
import { roleLabels } from '@/lib/labels'

import { ProfileDelete } from './profile-delete'
import { ProfileGithub } from './profile-github'
import { ProfileName } from './profile-name'

type User = typeof authClient.$Infer.Session.user

type ProfileDialogProps = {
  user: User
  open: boolean
  onOpenChange: (open: boolean) => void
}

const ProfileDialog = ({ user, open, onOpenChange }: ProfileDialogProps) => {
  const rows = [
    { label: 'Username', value: user.displayUsername ?? user.username },
    { label: 'Email', value: user.email },
    {
      label: 'Role',
      value: roleLabels[(user.role ?? 'user') as UserRole] ?? user.role,
    },
    { label: 'Member since', value: formatDate(user.createdAt) },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Profile</DialogTitle>
          <DialogDescription>Your account details.</DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3">
            <div className="contents">
              <dt className="text-muted-foreground self-start pt-1.5">Name</dt>
              <dd className="min-w-0">
                <ProfileName name={user.name} />
              </dd>
            </div>
            {rows.map(({ label, value }) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="truncate">{value ?? '—'}</dd>
              </div>
            ))}
          </dl>
          <Separator />
          <ProfileGithub />
          <Separator />
          <ProfileDelete onClose={() => onOpenChange(false)} />
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

export { ProfileDialog }
