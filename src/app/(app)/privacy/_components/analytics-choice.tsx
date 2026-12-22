'use client'

import { Button } from '@/components/ui/button'
import {
  setAnalyticsConsent,
  useAnalyticsConsent,
} from '@/hooks/use-analytics-consent'

const descriptions = {
  pending: 'Loading your choice…',
  unset: 'You have not chosen yet, so fingerprinting is off.',
  granted: 'You allowed fingerprinting in this browser.',
  denied: 'You declined fingerprinting in this browser.',
  dnt: 'Your browser sends Do Not Track, so fingerprinting is off.',
}

const AnalyticsChoice = () => {
  const consent = useAnalyticsConsent()

  // o reload descarta o id que o Umami guarda em memória
  const withdraw = () => {
    setAnalyticsConsent('denied')
    window.location.reload()
  }

  return (
    <div className="ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 text-sm ring-1 sm:flex-row sm:items-center sm:justify-between">
      <p role="status">{descriptions[consent]}</p>
      {consent === 'granted' && (
        <Button variant="outline" onClick={withdraw}>
          Withdraw consent
        </Button>
      )}
      {(consent === 'denied' || consent === 'unset') && (
        <Button
          variant="outline"
          onClick={() => setAnalyticsConsent('granted')}
        >
          Allow fingerprinting
        </Button>
      )}
    </div>
  )
}

export { AnalyticsChoice }
