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
    },
  },
}

export default nextConfig
