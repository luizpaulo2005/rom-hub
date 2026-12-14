import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'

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
    <header className="flex items-center justify-between border-b py-2">
      <Link href="/" className="font-semibold">
        rom<span className="text-muted-foreground">.hub</span>
      </Link>
      <nav className="flex items-center gap-1">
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
        <UserMenu />
      </div>
    </header>
  )
}

export { Header }
