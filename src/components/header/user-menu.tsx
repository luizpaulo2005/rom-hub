'use client'

import { LogOut, User } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { authClient } from '@/auth/client'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { ProfileDialog } from './profile-dialog'

const maintainerLinks = [
  { href: '/dashboard/projects', label: 'My projects' },
  { href: '/dashboard/releases', label: 'My releases' },
  { href: '/dashboard/bugs', label: 'My bugs' },
  { href: '/dashboard/submissions', label: 'My submissions' },
]

const adminLinks = [
  { href: '/dashboard/approvals', label: 'Approvals' },
  { href: '/dashboard/catalog', label: 'Catalog' },
  { href: '/dashboard/users', label: 'Users' },
  { href: '/dashboard/notices', label: 'Notices' },
  { href: '/dashboard/audit', label: 'Audit log' },
]

const UserMenu = () => {
  const { push, refresh } = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [profileOpen, setProfileOpen] = useState(false)

  if (isPending) return null

  if (!session) {
    return (
      <Link href="/sign-in" className={buttonVariants({ variant: 'outline' })}>
        Sign in
      </Link>
    )
  }

  const { role, username, displayUsername } = session.user
  const isMaintainer = role === 'maintainer' || role === 'admin'
  const isAdmin = role === 'admin'

  const handleSignOut = async () => {
    await authClient.signOut()
    push('/')
    refresh()
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" />}>
          {displayUsername ?? username ?? session.user.name}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setProfileOpen(true)}>
              <User />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/dashboard/requests" />}>
              My requests
            </DropdownMenuItem>
            {!isMaintainer && (
              <DropdownMenuItem
                render={<Link href="/dashboard/requests?tab=maintainer" />}
              >
                Become a maintainer
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
          {isMaintainer && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {maintainerLinks.map(({ href, label }) => (
                  <DropdownMenuItem key={href} render={<Link href={href} />}>
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </>
          )}
          {isAdmin && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Admin</DropdownMenuLabel>
                {adminLinks.map(({ href, label }) => (
                  <DropdownMenuItem key={href} render={<Link href={href} />}>
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
            <LogOut />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ProfileDialog
        user={session.user}
        open={profileOpen}
        onOpenChange={setProfileOpen}
      />
    </>
  )
}

export { adminLinks, maintainerLinks, UserMenu }
