import type { Metadata } from 'next'
import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'

const metadata: Metadata = {
  title: 'Registration disabled',
}

const Page = () => {
  return (
    <div className="bg-background w-full max-w-sm space-y-4 rounded-md p-4">
      <p className="text-md font-semibold">Registration is disabled.</p>
      <p className="text-muted-foreground text-sm">
        There is no account linked to this GitHub profile, and new sign-ups are
        closed right now.
      </p>
      <Link href="/sign-in" className={buttonVariants({ className: 'w-full' })}>
        Back to sign in
      </Link>
    </div>
  )
}

export { metadata, Page as default }
