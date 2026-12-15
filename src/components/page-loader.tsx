import { Loader2 } from 'lucide-react'

// fallback do <Suspense> das páginas
const PageLoader = () => (
  <div className="text-muted-foreground flex justify-center py-16">
    <Loader2 className="size-5 animate-spin" />
  </div>
)

export { PageLoader }
