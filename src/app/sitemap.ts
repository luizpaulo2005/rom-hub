import type { MetadataRoute } from 'next'

import { db } from '@/db'
import { publicProject, publicRelease } from '@/lib/public'
import { site } from '@/lib/site'

// gerado a cada requisição (lê o banco sem 'use cache'); assim o build não
// depende do banco. ponytail: um sitemap só, dividir com generateSitemaps se
// passar de 50 mil URLs
const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const base = site.url

  if (!base) return []

  const approved = { approvalStatus: 'approved' as const }

  const [brands, devices, roms, projects, releases] = await Promise.all([
    db.query.brands.findMany({ where: approved, columns: { slug: true } }),
    db.query.devices.findMany({
      where: approved,
      columns: { codename: true, updatedAt: true },
    }),
    db.query.roms.findMany({
      where: approved,
      columns: { slug: true, updatedAt: true },
    }),
    db.query.projects.findMany({
      where: publicProject,
      columns: { slug: true, updatedAt: true },
    }),
    db.query.releases.findMany({
      where: publicRelease,
      columns: { versionTag: true, updatedAt: true },
      with: { project: { columns: { slug: true } } },
    }),
  ])

  const url = (path: string) => new URL(path, base).href

  return [
    { url: url('/'), changeFrequency: 'daily', priority: 1 },
    ...['/brands', '/devices', '/roms', '/projects'].map((path) => ({
      url: url(path),
      changeFrequency: 'daily' as const,
    })),
    { url: url('/privacy'), changeFrequency: 'yearly' },
    ...brands.map(({ slug }) => ({ url: url(`/brands/${slug}`) })),
    ...devices.map(({ codename, updatedAt }) => ({
      url: url(`/devices/${codename}`),
      lastModified: updatedAt,
    })),
    ...roms.map(({ slug, updatedAt }) => ({
      url: url(`/roms/${slug}`),
      lastModified: updatedAt,
    })),
    ...projects.map(({ slug, updatedAt }) => ({
      url: url(`/projects/${slug}`),
      lastModified: updatedAt,
    })),
    ...releases.map(({ versionTag, updatedAt, project }) => ({
      url: url(`/projects/${project.slug}/${encodeURIComponent(versionTag)}`),
      lastModified: updatedAt,
    })),
  ]
}

export { sitemap as default }
