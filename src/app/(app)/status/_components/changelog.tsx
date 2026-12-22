import { ChevronDown, ExternalLink } from 'lucide-react'

import { MarkdownContent } from '@/components/markdown'
import { Section } from '@/components/section'
import { buttonVariants } from '@/components/ui/button'
import { site } from '@/lib/site'

import { versions } from '../_lib/changelog'

const Changelog = () => (
  <Section
    title="Changelog"
    description={`What changed in each version of ${site.name}.`}
    action={
      <a
        href={`${site.repositoryUrl}/releases`}
        target="_blank"
        rel="noreferrer"
        className={buttonVariants({ variant: 'outline', size: 'sm' })}
      >
        <ExternalLink />
        GitHub releases
      </a>
    }
  >
    <div className="ring-foreground/10 divide-y rounded-xl ring-1">
      {versions.map(({ version, body }, index) => (
        <details key={version} open={index === 0} className="group">
          <summary className="focus-visible:ring-ring/50 flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl p-4 outline-none focus-visible:ring-3 [&::-webkit-details-marker]:hidden">
            <span className="font-mono text-sm font-medium">v{version}</span>
            <ChevronDown className="text-muted-foreground size-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="px-4 pb-4">
            <MarkdownContent>{body}</MarkdownContent>
          </div>
        </details>
      ))}
    </div>
  </Section>
)

export { Changelog }
