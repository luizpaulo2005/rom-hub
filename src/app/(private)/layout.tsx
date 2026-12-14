import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { QueryProvider } from '@/providers/query'

const PrivateLayout = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => {
  return (
    <main className="mx-auto max-w-7xl overflow-x-hidden">
      <QueryProvider>
        <section className="flex min-h-screen w-full flex-col">
          <Header />
          <div className="flex-1">{children}</div>
          <Footer />
        </section>
      </QueryProvider>
    </main>
  )
}

export default PrivateLayout
