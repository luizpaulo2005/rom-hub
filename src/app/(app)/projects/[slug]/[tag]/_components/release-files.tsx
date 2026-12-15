import { Download, ExternalLink } from 'lucide-react'

import { EmptyState } from '@/components/empty-state'
import { buttonVariants } from '@/components/ui/button'
import { formatBytes } from '@/lib/format'

type ReleaseFile = {
  id: string
  name: string
  url: string
  mirrorUrl: string | null
  sha256: string | null
  size: number | null
}

// as URLs foram validadas como http(s) no envio
const ReleaseFiles = ({ files }: { files: ReleaseFile[] }) => {
  if (files.length === 0) return <EmptyState>No files listed yet.</EmptyState>

  return (
    <ul className="flex flex-col gap-3">
      {files.map(({ id, name, url, mirrorUrl, sha256, size }) => (
        <li
          key={id}
          className="ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1 sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="font-mono text-sm font-medium break-all">
              {name}
            </span>
            {size !== null && (
              <span className="text-muted-foreground text-xs">
                {formatBytes(size)}
              </span>
            )}
            {sha256 && (
              <span className="text-muted-foreground font-mono text-xs break-all">
                SHA-256 {sha256}
              </span>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className={buttonVariants({ size: 'sm' })}
            >
              <Download />
              Download
            </a>
            {mirrorUrl && (
              <a
                href={mirrorUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                <ExternalLink />
                Mirror
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

export { ReleaseFiles }
