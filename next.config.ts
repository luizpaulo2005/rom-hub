import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /* config options here */
  // o pm2 roda .next/standalone/server.js
  output: 'standalone',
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
