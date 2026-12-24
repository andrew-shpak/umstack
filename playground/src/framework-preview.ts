import { t } from './i18n'

export type Framework = 'React' | 'Vue' | 'Svelte' | 'Solid' | 'Angular'
type Cleanup = () => void
type Mount<Kind> = (container: HTMLElement, kind: Kind) => Cleanup | Promise<Cleanup>
export type FrameworkLoaders<Kind> = Record<Framework, () => Promise<Mount<Kind>>>

export interface FrameworkSelectorMessages {
  readonly loading: (framework: Framework) => string
  readonly error: (framework: Framework) => string
  readonly retry: string
}

function defaultMessages(): FrameworkSelectorMessages {
  return {
    loading: framework => t('preview.loadingAdapter', { framework }),
    error: framework => t('preview.loadAdapterError', { framework }),
    retry: t('preview.retry'),
  }
}

function formatError(error: unknown): string {
  if (error instanceof Error && error.message.trim()) return error.message.trim()
  return String(error)
}

export function withFrameworkSelector<Kind>(
  base: (container: HTMLElement) => void | Cleanup,
  kind: Kind,
  loaders: FrameworkLoaders<Kind>,
  labels: () => { heading: string; choice?: string },
  className = '',
  getMessages: () => FrameworkSelectorMessages = defaultMessages,
) {
  return (container: HTMLElement) => {
    const baseCleanup = base(container)
    const { heading: title, choice } = labels()
    const section = document.createElement('section')
    section.className = `showcase__section framework-selector ${className}`.trim()

    const heading = document.createElement('h3')
    heading.className = 'showcase__label'
    heading.textContent = title

    const controls = document.createElement('div')
    controls.className = 'framework-selector__controls'

    const select = document.createElement('select')
    select.className = 'preview__select framework-selector__select'
    select.setAttribute('aria-label', title)
    if (choice) select.add(new Option(choice, ''))
    for (const framework of Object.keys(loaders)) select.add(new Option(framework, framework))
    controls.append(select)

    const target = document.createElement('div')
    target.className = 'showcase__row framework-selector__stage'
    section.append(heading, controls, target)
    container.append(section)

    let generation = 0
    let cleanup: Cleanup | undefined
    const events = new AbortController()

    const loadSelected = async () => {
      const current = ++generation
      cleanup?.()
      cleanup = undefined
      target.replaceChildren()
      target.removeAttribute('aria-busy')

      const framework = select.value as Framework | ''
      if (!framework) return

      const messages = getMessages()
      const loading = document.createElement('div')
      loading.className = 'preview__loading'
      loading.setAttribute('role', 'status')
      loading.textContent = messages.loading(framework)
      target.setAttribute('aria-busy', 'true')
      target.append(loading)

      const host = document.createElement('div')
      host.className = 'framework-selector__host'
      host.hidden = true
      target.append(host)

      try {
        const mount = await loaders[framework]()
        if (current !== generation) return
        // Keep the host connected and visible so adapter mount callbacks can measure layout.
        host.hidden = false
        const stop = await mount(host, kind)
        if (current !== generation) {
          stop()
          return
        }
        loading.remove()
        cleanup = stop
        target.removeAttribute('aria-busy')
      } catch (error) {
        if (current !== generation) return
        target.removeAttribute('aria-busy')

        const box = document.createElement('div')
        box.className = 'preview__error'
        box.setAttribute('role', 'alert')

        const message = document.createElement('p')
        message.className = 'preview__error-title'
        message.textContent = messages.error(framework)

        const detail = document.createElement('p')
        detail.className = 'preview__error-detail'
        detail.textContent = formatError(error)

        const retry = document.createElement('button')
        retry.type = 'button'
        retry.className = 'preview__retry'
        retry.textContent = messages.retry
        retry.addEventListener(
          'click',
          () => {
            void loadSelected()
          },
          { signal: events.signal },
        )

        box.append(message, detail, retry)
        target.replaceChildren(box)
      }
    }

    select.addEventListener(
      'change',
      () => {
        void loadSelected()
      },
      { signal: events.signal },
    )
    void loadSelected()

    return () => {
      generation++
      events.abort()
      cleanup?.()
      cleanup = undefined
      if (typeof baseCleanup === 'function') baseCleanup()
    }
  }
}
