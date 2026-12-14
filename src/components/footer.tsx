import packageJson from '../../package.json'

const releaseUrl = `https://github.com/luizpaulo2005/rom-hub/releases/tag/v${packageJson.version}`

const Footer = () => {
  return (
    <footer className="text-muted-foreground flex items-center justify-between border-t py-4 text-sm">
      <p>Custom ROM releases, changelogs and device support.</p>
      <a
        href={releaseUrl}
        target="_blank"
        rel="noreferrer"
        className="hover:text-foreground font-mono transition-colors"
      >
        v{packageJson.version}
      </a>
    </footer>
  )
}

export { Footer }
