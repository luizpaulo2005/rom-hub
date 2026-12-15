import { Clock, Wrench } from 'lucide-react'
import Link from 'next/link'

import { getSession, hasPermission } from '@/auth/permission'
import { buttonVariants } from '@/components/ui/button'
import { db } from '@/db'

const requestsHref = '/dashboard/requests?tab=maintainer'

// só para quem pode pedir para virar maintainer (cargo user). Com pedido em
// aberto, avisa que está em análise em vez de convidar de novo
const MaintainerBanner = async () => {
  const session = await getSession()

  if (!session) return null
  if (
    !(await hasPermission(session.user.role, { maintainerRequest: ['create'] }))
  ) {
    return null
  }

  const pending = await db.query.maintainerRequests.findFirst({
    where: { userId: session.user.id, status: 'pending' },
    columns: { id: true },
  })

  const Icon = pending ? Clock : Wrench

  return (
    <section
      aria-label="Maintainer access"
      className="bg-muted/40 ring-foreground/10 mb-10 flex flex-col gap-3 rounded-xl p-4 text-sm ring-1 sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 flex-1 gap-3">
        <Icon className="text-muted-foreground mt-0.5 size-4 shrink-0" />
        <div className="flex flex-col gap-1">
          <p className="font-medium">
            {pending
              ? 'Your maintainer request is under review'
              : 'Maintain a custom ROM?'}
          </p>
          <p className="text-muted-foreground">
            {pending
              ? 'An admin will answer it soon. You can follow it in My requests.'
              : 'Ask for maintainer access to publish your projects and releases here.'}
          </p>
        </div>
      </div>
      <Link
        href={requestsHref}
        className={buttonVariants({
          variant: pending ? 'outline' : 'default',
          size: 'sm',
          className: 'shrink-0 self-start sm:self-center',
        })}
      >
        {pending ? 'View request' : 'Become a maintainer'}
      </Link>
    </section>
  )
}

export { MaintainerBanner }
