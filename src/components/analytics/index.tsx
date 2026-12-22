'use client'

import Script from 'next/script'
import { useEffect, useState } from 'react'

import { useAnalyticsConsent } from '@/hooks/use-analytics-consent'
import { getVisitorId } from '@/lib/visitor-id'

import { ConsentBanner } from './consent-banner'

declare global {
  interface Window {
    umami?: { identify: (id: string) => Promise<void> }
  }
}

type AnalyticsProps = {
  websiteId?: string
}

const Analytics = ({ websiteId }: AnalyticsProps) => {
  const consent = useAnalyticsConsent()
  const [isLoaded, setIsLoaded] = useState(false)

  // liga as visitas ao FingerprintJS só com consentimento; sem ele o Umami
  // segue anônimo
  useEffect(() => {
    if (!isLoaded || consent !== 'granted') return

    getVisitorId().then((id) => {
      if (id) return window.umami?.identify(id)
    })
  }, [isLoaded, consent])

  return (
    <>
      {/* analytics sem cookies; o /stats.js é o rewrite para o Umami */}
      {websiteId && (
        <Script
          src="/stats.js"
          data-website-id={websiteId}
          data-do-not-track="true"
          data-exclude-search="true"
          onLoad={() => setIsLoaded(true)}
        />
      )}
      {consent === 'unset' && <ConsentBanner />}
    </>
  )
}

export { Analytics }
