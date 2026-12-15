import Link from 'next/link'

import { getSession } from '@/auth/permission'
import { buttonVariants } from '@/components/ui/button'

// só para quem não está logado; quem tem conta vai direto ao feed
const Hero = async () => {
  if (await getSession()) return null

  return (
    <section className="mb-10 flex flex-col gap-4 border-b pb-10">
      <h1 className="text-3xl font-semibold tracking-tight">
        Custom ROMs for your device, in one place.
      </h1>
      <p className="text-muted-foreground max-w-2xl text-sm">
        Find builds by device, see what works in each release and follow known
        bugs, kept up to date by the maintainers themselves.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href="/devices" className={buttonVariants()}>
          Browse devices
        </Link>
        <Link
          href="/sign-up"
          className={buttonVariants({ variant: 'outline' })}
        >
          Become a maintainer
        </Link>
      </div>
    </section>
  )
}

export { Hero }
