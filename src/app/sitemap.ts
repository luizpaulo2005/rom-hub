import type { MetadataRoute } from 'next'

import { site } from '@/lib/site'

// brands, devices, roms e projects públicos entram na fase 6 (área pública)
const sitemap = (): MetadataRoute.Sitemap => {
  if (!site.url) return []

  return [
    {
      url: site.url.href,
      changeFrequency: 'daily',
      priority: 1,
    },
  ]
}

export { sitemap as default }
