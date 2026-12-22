import type { CatalogKind } from './catalog-example-data'
import { withFrameworkSelector, type FrameworkLoaders } from './framework-preview'
import { getLocale } from './i18n'

const loaders: FrameworkLoaders<CatalogKind> = {
  React: async () => (await import('./react-catalog-examples')).mount,
  Vue: async () => (await import('./vue-catalog-examples')).mount,
  Svelte: async () => {
    const [{ mount, unmount }, { default: Example }] = await Promise.all([
      import('svelte'),
      import('./SvelteCatalogExample.svelte'),
    ])
    return (target, kind) => {
      const app = mount(Example, { target, props: { kind } })
      return () => { void unmount(app) }
    }
  },
  Solid: async () => (await import('./solid-catalog-examples')).mount,
  Angular: async () => (await import('./angular-catalog-examples')).mount,
}

export function withCatalogPreview(base: (container: HTMLElement) => void | (() => void), kind: CatalogKind) {
  // Nothing mounts until a framework is chosen, so page-wide queries still match only the main demo.
  return withFrameworkSelector(base, kind, loaders, () => getLocale() === 'uk'
    ? { heading: 'Адаптер фреймворку', choice: 'Оберіть фреймворк' }
    : { heading: 'Framework adapter', choice: 'Choose a framework' })
}
