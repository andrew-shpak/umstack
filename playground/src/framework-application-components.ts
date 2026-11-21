import { withFrameworkSelector, type FrameworkLoaders } from './framework-preview'
import { getLocale } from './i18n'

const loaders: FrameworkLoaders<string> = {
  React: async () => (await import('./react-application-examples')).mount,
  Vue: async () => (await import('./vue-application-examples')).mount,
  Svelte: async () => {
    const [{ mount, unmount }, { default: Example }] = await Promise.all([
      import('svelte'),
      import('./SvelteApplicationExample.svelte'),
    ])
    return (target, kind) => {
      const app = mount(Example, { target, props: { kind } })
      return () => { void unmount(app) }
    }
  },
  Solid: async () => (await import('./solid-application-examples')).mount,
  Angular: async () => (await import('./angular-application-examples')).mount,
}

export function withFrameworkPreview(base: (container: HTMLElement) => void | (() => void), kind: string) {
  return withFrameworkSelector(base, kind, loaders, () => ({
    heading: getLocale() === 'uk' ? 'Адаптер фреймворку' : 'Framework adapter',
  }))
}
