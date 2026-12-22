import './globals.css'

import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono as GeistMono } from 'next/font/google'

import { Analytics } from '@/components/analytics'
import { Toaster } from '@/components/ui/sonner'
import { env } from '@/lib/env'
import { brandColors, site } from '@/lib/site'
import { cn } from '@/lib/utils'
import { ProgressProvider } from '@/providers/progress'
import { ThemeProvider } from '@/providers/theme'

const fontSans = Geist({
  subsets: ['latin'],
  variable: '--font-sans',
})

const fontMono = GeistMono({
  subsets: ['latin'],
  variable: '--font-mono',
})

export const metadata: Metadata = {
  metadataBase: site.url,
  title: {
    default: site.name,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_US',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: brandColors.light },
    { media: '(prefers-color-scheme: dark)', color: brandColors.dark },
  ],
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        'font-sans',
        fontSans.variable,
        'font-mono',
        fontMono.variable,
      )}
    >
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ProgressProvider>
            <Toaster richColors />
            {children}
            <Analytics websiteId={env.NEXT_PUBLIC_UMAMI_WEBSITE_ID} />
          </ProgressProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
