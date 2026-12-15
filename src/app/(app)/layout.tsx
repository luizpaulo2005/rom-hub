import { Suspense } from 'react'

import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { NoticeBanner } from '@/components/notice-banner'
import { QueryProvider } from '@/providers/query'

const AppLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => {
  return (
    <main className="mx-auto max-w-7xl overflow-x-hidden">
      <QueryProvider>
        <section className="flex min-h-screen w-full flex-col">
          <Header />
          <Suspense fallback={null}>
            <NoticeBanner />
          </Suspense>
          <div className="flex-1">{children}</div>
          <Footer />
        </section>
      </QueryProvider>
    </main>
  )
}

export default AppLayout
