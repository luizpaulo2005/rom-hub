import { eq } from 'drizzle-orm'
import { cache } from 'react'

import { db } from '@/db'
import { releaseViews } from '@/db/schema'
import { bugOriginWith } from '@/lib/bug-origin'
import { publicProject, publicRelease } from '@/lib/public'

// só o que é público do dono: nunca e-mail
const ownerColumns = {
  name: true,
  username: true,
  displayUsername: true,
} as const

// ponytail: lista todos os projects públicos de uma vez; paginar ou buscar
// quando passar de algumas centenas
const getProjects = () =>
  db.query.projects.findMany({
    where: publicProject,
    columns: { slug: true, name: true, status: true, distribution: true },
    orderBy: { name: 'asc' },
    with: {
      device: { columns: { marketName: true, codename: true } },
      rom: { columns: { name: true } },
    },
  })

// cache do React: generateMetadata e a página fazem uma query só
const getProject = cache((slug: string) =>
  db.query.projects.findFirst({
    where: { slug, ...publicProject },
    columns: {
      id: true,
      ownerId: true,
      slug: true,
      name: true,
      status: true,
      distribution: true,
      repos: true,
    },
    with: {
      owner: { columns: ownerColumns },
      device: { columns: { marketName: true, codename: true } },
      rom: { columns: { name: true, slug: true } },
      releases: {
        where: { status: 'published' },
        columns: {
          versionTag: true,
          androidVersion: true,
          channel: true,
          buildDate: true,
        },
        orderBy: { buildDate: 'desc', createdAt: 'desc' },
      },
    },
  }),
)

// release publicada de project público, com tudo da página e os bugs do
// project (o filtro de abertos/corrigidos é feito em bugsInRelease)
const getRelease = cache((slug: string, versionTag: string) =>
  db.query.releases.findFirst({
    where: {
      versionTag,
      ...publicRelease,
      project: { ...publicProject, slug },
    },
    with: {
      project: {
        columns: {
          id: true,
          ownerId: true,
          name: true,
          slug: true,
          status: true,
          distribution: true,
        },
        with: {
          device: { columns: { marketName: true, codename: true } },
          bugs: {
            columns: {
              id: true,
              title: true,
              description: true,
              severity: true,
            },
            orderBy: { createdAt: 'asc' },
            with: {
              foundIn: {
                columns: { id: true, buildDate: true, createdAt: true },
              },
              fixedIn: {
                columns: {
                  id: true,
                  versionTag: true,
                  status: true,
                  buildDate: true,
                  createdAt: true,
                },
              },
              ...bugOriginWith,
            },
          },
        },
      },
      variants: {
        columns: { id: true, model: true, region: true },
        orderBy: { model: 'asc' },
      },
      files: { orderBy: { id: 'asc' } },
      checks: {
        columns: { item: true, status: true, notes: true },
        orderBy: { id: 'asc' },
      },
    },
  }),
)

const countReleaseViews = (releaseId: string) =>
  db.$count(releaseViews, eq(releaseViews.releaseId, releaseId))

// todas as releases do project, drafts inclusive: só para o dono, no
// "Mark as fixed" da página da release
const getOwnerReleases = (projectId: string) =>
  db.query.releases.findMany({
    where: { projectId },
    columns: {
      id: true,
      versionTag: true,
      status: true,
      buildDate: true,
      createdAt: true,
    },
    orderBy: { buildDate: 'desc', createdAt: 'desc' },
  })

type ProjectDetails = NonNullable<Awaited<ReturnType<typeof getProject>>>
type ReleaseDetails = NonNullable<Awaited<ReturnType<typeof getRelease>>>
type OwnerRelease = Awaited<ReturnType<typeof getOwnerReleases>>[number]

export {
  countReleaseViews,
  getOwnerReleases,
  getProject,
  getProjects,
  getRelease,
  type OwnerRelease,
  type ProjectDetails,
  type ReleaseDetails,
}
