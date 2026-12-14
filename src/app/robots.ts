import type { MetadataRoute } from 'next'

import { site } from '@/lib/site'

const robots = (): MetadataRoute.Robots => {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/dashboard',
        '/choose-username',
        '/registration-disabled',
      ],
    },
    sitemap: site.url ? new URL('/sitemap.xml', site.url).href : undefined,
  }
}

export { robots as default }
