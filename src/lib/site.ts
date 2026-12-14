import { envServer } from '@/lib/env-server'

const site = {
  name: 'rom.hub',
  description: 'Custom ROM releases, changelogs and device support.',
  repositoryUrl: 'https://github.com/luizpaulo2005/rom-hub',
  // URL pública do app; null no build sem env, e o Next usa o fallback dele
  url: URL.parse(envServer.BETTER_AUTH_URL ?? ''),
}

// hex equivalentes aos tokens de globals.css (ImageResponse e theme-color não
// entendem oklch nem variáveis CSS)
const brandColors = {
  light: '#f3f4fa',
  dark: '#050505',
  foreground: '#fafafa',
  muted: '#a1a1a1',
}

export { brandColors, site }
