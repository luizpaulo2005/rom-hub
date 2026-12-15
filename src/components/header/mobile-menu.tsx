'use client'

import { cn } from 'cn'
import { LogOut, Menu, User } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { type ReactNode, useState } from 'react'

import { authClient } from '@/auth/client'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { Separator } from '@/components/ui/separator'

import { ProfileDialog } from './profile-dialog'
import { adminLinks, maintainerLinks } from './user-menu'

type NavLink = { href: string; label: string }

const itemClass = buttonVariants({
  variant: 'ghost',
  className: 'w-full justify-start',
})

const Group = ({
  label,
  children,
}: {
  label?: string
  children: ReactNode
}) => (
  <div className="flex flex-col gap-0.5">
    {label && (
      <span className="text-muted-foreground px-2.5 pt-2 pb-1 text-xs">
        {label}
      </span>
    )}
    {children}
  </div>
)

// o usePathname fica aqui, e não no MobileMenu: o link só monta com a gaveta
// aberta, então não bloqueia o prerender (cacheComponents)
const DrawerLink = ({
  href,
  label,
  onClick,
}: NavLink & { onClick: () => void }) => {
  const pathname = usePathname()
  const isActive = pathname === href || pathname.startsWith(`${href}/`)

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={cn(itemClass, isActive && 'bg-muted')}
    >
      {label}
    </Link>
  )
}

// header no celular: os links do topo e os do menu do usuário numa gaveta só
const MobileMenu = ({ links }: { links: NavLink[] }) => {
  const { push, refresh } = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const role = session?.user.role
  const isMaintainer = role === 'maintainer' || role === 'admin'
  const isAdmin = role === 'admin'

  const close = () => setOpen(false)

  const renderLinks = (items: NavLink[]) =>
    items.map((item) => (
      <DrawerLink key={item.href} {...item} onClick={close} />
    ))

  const handleSignOut = async () => {
    close()
    await authClient.signOut()
    push('/')
    refresh()
  }

  return (
    <>
      <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
        <DrawerTrigger
          render={<Button variant="ghost" size="icon" aria-label="Open menu" />}
        >
          <Menu />
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader className="text-left">
            <DrawerTitle>
              {session
                ? (session.user.displayUsername ??
                  session.user.username ??
                  session.user.name)
                : 'Menu'}
            </DrawerTitle>
          </DrawerHeader>
          <nav className="flex flex-1 flex-col gap-2 overflow-y-auto p-4">
            <Group>{renderLinks(links)}</Group>
            {session && (
              <>
                <Separator />
                <Group>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      close()
                      setProfileOpen(true)
                    }}
                  >
                    <User />
                    Profile
                  </button>
                  {renderLinks([
                    { href: '/dashboard/requests', label: 'My requests' },
                    ...(isMaintainer
                      ? []
                      : [
                          {
                            href: '/dashboard/requests?tab=maintainer',
                            label: 'Become a maintainer',
                          },
                        ]),
                  ])}
                </Group>
              </>
            )}
            {isMaintainer && (
              <>
                <Separator />
                <Group>{renderLinks(maintainerLinks)}</Group>
              </>
            )}
            {isAdmin && (
              <>
                <Separator />
                <Group label="Admin">{renderLinks(adminLinks)}</Group>
              </>
            )}
          </nav>
          {!isPending && (
            <DrawerFooter className="border-t pt-4">
              {session ? (
                <Button variant="outline" onClick={handleSignOut}>
                  <LogOut />
                  Sign out
                </Button>
              ) : (
                <Link
                  href="/sign-in"
                  onClick={close}
                  className={buttonVariants()}
                >
                  Sign in
                </Link>
              )}
            </DrawerFooter>
          )}
        </DrawerContent>
      </Drawer>
      {session && (
        <ProfileDialog
          user={session.user}
          open={profileOpen}
          onOpenChange={setProfileOpen}
        />
      )}
    </>
  )
}

export { MobileMenu }
