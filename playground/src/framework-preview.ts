export type Framework = 'React' | 'Vue' | 'Svelte' | 'Solid' | 'Angular'
type Cleanup = () => void
type Mount<Kind> = (container: HTMLElement, kind: Kind) => Cleanup | Promise<Cleanup>
export type FrameworkLoaders<Kind> = Record<Framework, () => Promise<Mount<Kind>>>

export function withFrameworkSelector<Kind>(
  base: (container: HTMLElement) => void | Cleanup,
  kind: Kind,
  loaders: FrameworkLoaders<Kind>,
  labels: () => { heading: string; choice?: string },
  className = '',
) {
  return (container: HTMLElement) => {
    const baseCleanup = base(container)
    const { heading: title, choice } = labels()
    const section = document.createElement('section')
    section.className = `showcase__section ${className}`.trim()
    const heading = document.createElement('h3')
    heading.className = 'showcase__label'
    heading.textContent = title
    const select = document.createElement('select')
    select.setAttribute('aria-label', title)
    if (choice) select.add(new Option(choice, ''))
    for (const framework of Object.keys(loaders)) select.add(new Option(framework, framework))
    const target = document.createElement('div')
    target.className = 'showcase__row'
    section.append(heading, select, target)
    container.append(section)

    let generation = 0
    let cleanup: Cleanup | undefined
    const change = async () => {
      const current = ++generation
      cleanup?.()
      cleanup = undefined
      target.replaceChildren()
      const framework = select.value as Framework | ''
      if (!framework) return

      const host = document.createElement('div')
      target.append(host)
      try {
        const mount = await loaders[framework]()
        if (current !== generation) return
        const stop = await mount(host, kind)
        if (current === generation) cleanup = stop
        else stop()
      } catch (error) {
        if (current === generation) target.textContent = `Unable to load adapter: ${String(error)}`
      }
    }
    const events = new AbortController()
    select.addEventListener('change', change, { signal: events.signal })
    void change()
    return () => {
      generation++
      events.abort()
      cleanup?.()
      if (typeof baseCleanup === 'function') baseCleanup()
    }
  }
}
