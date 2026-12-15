import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'

import { MobileMenu } from './mobile-menu'
import { ToggleTheme } from './toggle-theme'
import { UserMenu } from './user-menu'

const links = [
  { href: '/brands', label: 'Brands' },
  { href: '/devices', label: 'Devices' },
  { href: '/roms', label: 'ROMs' },
  { href: '/projects', label: 'Projects' },
]

const Header = () => {
  return (
    <header className="flex items-center justify-between gap-2 border-b px-4 py-2">
      <Link href="/" className="font-semibold">
        rom<span className="text-muted-foreground">.hub</span>
      </Link>
      <nav className="hidden items-center gap-1 md:flex">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={buttonVariants({ variant: 'ghost' })}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-1">
        <ToggleTheme />
        {/* abaixo do md os links e o menu do usuário vão para a gaveta */}
        <div className="hidden md:block">
          <UserMenu />
        </div>
        <div className="md:hidden">
          <MobileMenu links={links} />
        </div>
      </div>
    </header>
  )
}

export { Header }
