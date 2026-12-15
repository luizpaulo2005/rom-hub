type OrderedRelease = { buildDate: string; createdAt: Date }

// ordem cronológica das releases de um project: build date e, no empate,
// a criada antes. buildDate é 'YYYY-MM-DD', então compara como texto
const compareReleases = (a: OrderedRelease, b: OrderedRelease) =>
  a.buildDate.localeCompare(b.buildDate) ||
  a.createdAt.getTime() - b.createdAt.getTime()

export { compareReleases, type OrderedRelease }
