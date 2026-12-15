import Link from 'next/link'

import { site } from '@/lib/site'

import packageJson from '../../package.json'

const releaseUrl = `${site.repositoryUrl}/releases/tag/v${packageJson.version}`

const Footer = () => {
  return (
    <footer className="text-muted-foreground flex flex-col gap-3 border-t px-4 py-4 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p>{site.description}</p>
      <div className="flex items-center gap-4">
        <Link
          href="/privacy"
          className="hover:text-foreground transition-colors"
        >
          Privacy
        </Link>
        <Link
          href="/status"
          className="hover:text-foreground transition-colors"
        >
          Status
        </Link>
        <a
          href={releaseUrl}
          target="_blank"
          rel="noreferrer"
          className="hover:text-foreground font-mono transition-colors"
        >
          v{packageJson.version}
        </a>
      </div>
    </footer>
  )
}

export { Footer }
