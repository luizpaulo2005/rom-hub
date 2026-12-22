import changelog from '../../../../../CHANGELOG.md'

// o changesets grava "## x.y.z" por versão, da mais nova para a mais antiga, e
// "- <hash>: texto" por mudança; o hash do commit não interessa a quem lê
const parseChangelog = (source: string) =>
  source
    .split(/^## /m)
    .slice(1)
    .map((entry) => {
      const [version, ...lines] = entry.split('\n')

      return {
        version: version.trim(),
        body: lines
          .join('\n')
          .replace(/^- [0-9a-f]{7,40}: /gm, '- ')
          .trim(),
      }
    })

const versions = parseChangelog(changelog)

export { versions }
