import { compareReleases, type OrderedRelease } from '@/lib/release-order'

type ReleaseRef = OrderedRelease & { id: string }

type BugRefs = {
  foundIn: ReleaseRef | null
  fixedIn: ReleaseRef | null
}

// regra 5: aberto na release = encontrado nela ou antes, e sem correção até
// ela; corrigido = fixedIn é ela. Bug sem foundIn (release apagada) fica de
// fora, porque não dá para saber desde quando existe
const bugsInRelease = <T extends BugRefs>(release: ReleaseRef, bugs: T[]) => ({
  open: bugs.filter(
    ({ foundIn, fixedIn }) =>
      !!foundIn &&
      compareReleases(foundIn, release) <= 0 &&
      (!fixedIn || compareReleases(fixedIn, release) > 0),
  ),
  fixed: bugs.filter(({ fixedIn }) => fixedIn?.id === release.id),
})

export { bugsInRelease }
