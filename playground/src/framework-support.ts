import angular from '../../packages/angular/package.json' with { type: 'json' }
import react from '../../packages/react/package.json' with { type: 'json' }
import remix from '../../packages/remix/package.json' with { type: 'json' }
import solid from '../../packages/solid/package.json' with { type: 'json' }
import svelte from '../../packages/svelte/package.json' with { type: 'json' }
import vue from '../../packages/vue/package.json' with { type: 'json' }

// Installation requirements come from the same manifests npm consumers receive.
export const frameworkSupport = new Map(
  [remix, react, vue, svelte, solid, angular].map(({ name, peerDependencies }) => [
    name,
    Object.entries(peerDependencies).map(([peer, range]) => `${peer} ${range}`).join(', '),
  ]),
)
