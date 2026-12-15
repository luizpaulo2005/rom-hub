import { Loader2 } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { getUserIdWithPermission } from '@/auth/permission'

import { PageContent } from './_components/page-content'
import { getUsers } from './_lib/queries'

const metadata: Metadata = {
  title: 'Users',
}

// o proxy já exige login; aqui falta conferir o cargo (admin)
const Users = async () => {
  const currentUserId = await getUserIdWithPermission({ user: ['list'] })

  if (!currentUserId) notFound()

  return <PageContent users={await getUsers()} currentUserId={currentUserId} />
}

const Page = () => {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Users</h1>
        <p className="text-muted-foreground text-sm">
          Accounts start as users. Promote them to maintainer or admin here.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="text-muted-foreground flex justify-center py-16">
            <Loader2 className="size-5 animate-spin" />
          </div>
        }
      >
        <Users />
      </Suspense>
    </div>
  )
}

export { metadata, Page as default }
