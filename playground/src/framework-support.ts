import angular from '../../packages/angular/package.json' with { type: 'json' }
import react from '../../packages/react/package.json' with { type: 'json' }
import remix from '../../packages/remix/package.json' with { type: 'json' }
import solid from '../../packages/solid/package.json' with { type: 'json' }
import svelte from '../../packages/svelte/package.json' with { type: 'json' }
import vue from '../../packages/vue/package.json' with { type: 'json' }
import web from '../../packages/web/package.json' with { type: 'json' }
import type { FrameworkId } from './framework-preference'

export interface FrameworkPackageInfo {
  readonly id: FrameworkId
  readonly name: string
  readonly peers: readonly string[]
  readonly peerRanges: string
  readonly installCommand: string
  readonly exports: readonly string[]
}

interface PackageManifest {
  readonly name: string
  readonly peerDependencies?: Record<string, string>
  readonly exports?: Record<string, unknown>
}

function toPackageInfo(id: FrameworkId, manifest: PackageManifest): FrameworkPackageInfo {
  const peerEntries = Object.entries(manifest.peerDependencies ?? {})
  const peers = peerEntries.map(([peer]) => peer)
  const peerRanges = peerEntries.map(([peer, range]) => `${peer} ${range}`).join(', ')
  const packages = ['@umstack/core', manifest.name, ...peers]
  return {
    id,
    name: manifest.name,
    peers,
    peerRanges,
    installCommand: `pnpm add ${packages.join(' ')}`,
    exports: Object.keys(manifest.exports ?? {}),
  }
}

export const frameworkPackages: Record<FrameworkId, FrameworkPackageInfo> = {
  web: toPackageInfo('web', web),
  remix: toPackageInfo('remix', remix),
  react: toPackageInfo('react', react),
  vue: toPackageInfo('vue', vue),
  svelte: toPackageInfo('svelte', svelte),
  solid: toPackageInfo('solid', solid),
  angular: toPackageInfo('angular', angular),
}

// Installation requirements come from the same manifests npm consumers receive.
export const frameworkSupport = new Map(
  [remix, react, vue, svelte, solid, angular].map(({ name, peerDependencies }) => [
    name,
    Object.entries(peerDependencies).map(([peer, range]) => `${peer} ${range}`).join(', '),
  ]),
)
