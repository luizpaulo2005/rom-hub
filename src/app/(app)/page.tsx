import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'

import { EmptyState } from '@/components/empty-state'
import { PageLoader } from '@/components/page-loader'
import { Section } from '@/components/section'
import { buttonVariants } from '@/components/ui/button'

import { FeedItem } from './_components/feed-item'
import { Hero } from './_components/hero'
import { MaintainerBanner } from './_components/maintainer-banner'
import { getFeed } from './_lib/feed'

type HomeProps = Pick<PageProps<'/'>, 'searchParams'>

// ?before=<id> pagina para trás; sem ele, as mais recentes
const Feed = async ({ searchParams }: HomeProps) => {
  const { before } = await searchParams
  const { activities, cursor, nextCursor } = await getFeed(
    typeof before === 'string' ? before : undefined,
  )

  return (
    <div className="flex flex-col gap-6">
      {activities.length > 0 ? (
        <ol className="flex flex-col gap-6">
          {activities.map((activity) => (
            <FeedItem key={activity.id} activity={activity} />
          ))}
        </ol>
      ) : (
        <EmptyState>
          {cursor ? 'No older activity.' : 'Nothing published yet.'}
        </EmptyState>
      )}
      {(cursor || nextCursor) && (
        <nav aria-label="Feed pages" className="flex justify-between gap-2">
          {cursor ? (
            <Link href="/" className={buttonVariants({ variant: 'outline' })}>
              <ChevronLeft />
              Newest
            </Link>
          ) : (
            <span />
          )}
          {nextCursor && (
            <Link
              href={`/?before=${nextCursor}`}
              className={buttonVariants({ variant: 'outline' })}
            >
              Older
              <ChevronRight />
            </Link>
          )}
        </nav>
      )}
    </div>
  )
}

const Page = ({ searchParams }: PageProps<'/'>) => {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <Suspense fallback={null}>
        <Hero />
        <MaintainerBanner />
      </Suspense>
      <Section
        title="Latest activity"
        description="New projects and releases from the maintainers."
      >
        <Suspense fallback={<PageLoader />}>
          <Feed searchParams={searchParams} />
        </Suspense>
      </Section>
    </div>
  )
}

export { Page as default }
