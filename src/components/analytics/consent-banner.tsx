import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { setAnalyticsConsent } from '@/hooks/use-analytics-consent'

// aceitar e recusar têm o mesmo peso visual: consentimento precisa ser livre
const ConsentBanner = () => {
  return (
    <section
      aria-label="Analytics consent"
      className="bg-background ring-foreground/10 fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-2xl flex-col gap-3 rounded-xl p-4 text-sm shadow-lg ring-1 sm:flex-row sm:items-center"
    >
      <p className="text-muted-foreground flex-1">
        Can we use a browser fingerprint to recognize repeat visits and count
        release views?{' '}
        <Link
          href="/privacy"
          className="text-foreground underline underline-offset-4"
        >
          Privacy policy
        </Link>
      </p>
      <div className="flex shrink-0 gap-2">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => setAnalyticsConsent('denied')}
        >
          Decline
        </Button>
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => setAnalyticsConsent('granted')}
        >
          Accept
        </Button>
      </div>
    </section>
  )
}

export { ConsentBanner }
