import { getLocale } from './i18n'
/** Lazy native-framework demos with cleanup even when navigation wins the import race. */
export function withFrameworkPreview(
  base: (container: HTMLElement) => void | (() => void),
  kind: string,
) {
  return (container: HTMLElement) => {
    const baseCleanup = base(container)
    const section = document.createElement('section')
    section.className = 'showcase__section'
    const heading = document.createElement('h3')
    heading.className = 'showcase__label'
    heading.textContent = getLocale() === 'uk' ? 'Адаптер фреймворку' : 'Framework adapter'
    const select = document.createElement('select')
    select.setAttribute('aria-label', getLocale() === 'uk' ? 'Адаптер фреймворку' : 'Framework adapter')
    for (const name of ['React', 'Vue', 'Svelte', 'Solid', 'Angular']) {
      const option = document.createElement('option')
      option.value = name
      option.textContent = name
      select.append(option)
    }
    const target = document.createElement('div')
    target.className = 'showcase__row'
    section.append(heading, select, target)
    container.append(section)
    let generation = 0,
      disposed = false,
      cleanup: (() => void) | undefined
    const change = async () => {
      const current = ++generation
      cleanup?.()
      cleanup = undefined
      target.replaceChildren()
      const host = document.createElement('div')
      target.append(host)
      try {
        let mount: (
          container: HTMLElement,
          kind: string,
        ) => (() => void) | Promise<() => void>
        if (select.value === 'React')
          mount = (await import('./react-application-examples')).mount
        else if (select.value === 'Vue')
          mount = (await import('./vue-application-examples')).mount
        else if (select.value === 'Solid')
          mount = (await import('./solid-application-examples')).mount
        else if (select.value === 'Angular')
          mount = (await import('./angular-application-examples')).mount
        else {
          const [{ mount: render, unmount }, { default: Example }] =
            await Promise.all([
              import('svelte'),
              import('./SvelteApplicationExample.svelte'),
            ])
          mount = (node, kind) => {
            const app = render(Example, { target: node, props: { kind } })
            return () => {
              void unmount(app)
            }
          }
        }
        if (disposed || current !== generation) return
        const stop = await mount(host, kind)
        if (disposed || current !== generation) stop()
        else cleanup = stop
      } catch (error) {
        if (!disposed && current === generation)
          target.textContent = `Unable to load adapter: ${String(error)}`
      }
    }
    select.addEventListener('change', change)
    void change()
    return () => {
      disposed = true
      generation++
      cleanup?.()
      if (typeof baseCleanup === 'function') baseCleanup()
    }
  }
}
