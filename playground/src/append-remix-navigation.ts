export function appendRemixNavigation(container: HTMLElement, kind: 'link' | 'form'): () => void {
  const section = document.createElement('section')
  section.className = 'showcase__section'
  const heading = document.createElement('h3')
  heading.textContent = 'Remix 1.3'
  const host = document.createElement('div')
  section.append(heading, host)
  container.append(section)
  let disposed = false
  let cleanup: (() => void) | undefined
  void import('./remix-navigation').then(({ mountRemixNavigation }) => {
    if (!disposed) cleanup = mountRemixNavigation(host, kind)
  })
  return () => { disposed = true; cleanup?.() }
}
