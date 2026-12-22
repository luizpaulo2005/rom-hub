'use client'

import { useEffect } from 'react'

import { recordReleaseView } from '@/actions/release-views'
import { useAnalyticsConsent } from '@/hooks/use-analytics-consent'
import { getVisitorId } from '@/lib/visitor-id'

type RecordViewProps = {
  releaseId: string
}

// roda no navegador para não contar prefetch. Falha de view não interessa a
// quem está lendo a página, então é ignorada
const RecordView = ({ releaseId }: RecordViewProps) => {
  const consent = useAnalyticsConsent()

  useEffect(() => {
    if (consent !== 'granted') return

    getVisitorId()
      .then((id) => {
        if (id) return recordReleaseView(releaseId, id)
      })
      .catch(() => {})
  }, [consent, releaseId])

  return null
}

export { RecordView }
