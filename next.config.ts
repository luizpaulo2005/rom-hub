import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /* config options here */
  // o pm2 roda .next/standalone/server.js
  output: 'standalone',
  poweredByHeader: false,
  // CSP só com frame-ancestors: script-src exigiria nonce, que tira o
  // render estático do cacheComponents
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    },
  ],
  // Umami pelo próprio domínio: o navegador não fala com terceiros e o
  // bloqueador de anúncio não barra. Entra no build, então o UMAMI_URL
  // (ex.: http://127.0.0.1:6904) precisa existir na hora do build
  rewrites: async () =>
    process.env.UMAMI_URL
      ? [
          {
            source: '/stats.js',
            destination: `${process.env.UMAMI_URL}/script.js`,
          },
          {
            source: '/api/send',
            destination: `${process.env.UMAMI_URL}/api/send`,
          },
        ]
      : [],
  cacheComponents: true,
  partialPrefetching: true,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
      // o /status importa o CHANGELOG.md; embutido no build porque o
      // standalone não leva o arquivo
      '*.md': {
        type: 'text',
      },
    },
  },
}

export default nextConfig
