import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest'
import { UmScrollShadow } from '../elements/um-scroll-shadow.js'

beforeEach(() => vi.stubGlobal('ResizeObserver', class {
  observe() {}
  disconnect() {}
}))
afterEach(() => { document.body.replaceChildren(); vi.unstubAllGlobals() })

beforeAll(() => {
  if (!customElements.get('um-scroll-shadow')) {
    customElements.define('um-scroll-shadow', UmScrollShadow)
  }
})

describe('UmScrollShadow', () => {
  it('defaults to vertical, normalizes shadow sizes, and labels the focusable region', () => {
    const el = document.createElement('um-scroll-shadow') as UmScrollShadow
    el.setAttribute('size', '60')
    el.setAttribute('label', 'Scrollable content')
    document.body.append(el)
    const container = el.querySelector<HTMLElement>('.scroll-shadow')!
    expect(container.dataset.orientation).toBe('vertical')
    expect(container.style.getPropertyValue('--scroll-shadow-size')).toBe('60px')
    expect(container.tabIndex).toBe(0)
    expect(container.getAttribute('role')).toBe('region')
    expect(container.getAttribute('aria-label')).toBe('Scrollable content')
    el.setAttribute('size', 'sm')
    el.removeAttribute('label')
    expect(container.style.getPropertyValue('--scroll-shadow-size')).toBe('')
    expect(container.hasAttribute('role')).toBe(false)
    expect(container.hasAttribute('aria-label')).toBe(false)
  })

  it('retains content and scroll position across updates, disconnection, and insertion', async () => {
    const el = document.createElement('um-scroll-shadow') as UmScrollShadow
    const input = document.createElement('input')
    el.append(input)
    document.body.append(el)
    const container = el.querySelector<HTMLElement>('.scroll-shadow')!
    container.scrollTop = 50
    input.value = 'Preserved'
    input.focus()
    el.setAttribute('hide-scrollbar', '')
    expect(container.dataset.hideScrollbar).toBe('')
    expect(document.activeElement).toBe(input)
    el.remove()
    const detachedContent = document.createTextNode('Added while detached')
    el.append(detachedContent)
    document.body.append(el)
    const added = document.createElement('button')
    el.append(added)
    await Promise.resolve()
    expect(el.querySelector('.scroll-shadow')).toBe(container)
    expect(container.scrollTop).toBe(50)
    expect(container.contains(input)).toBe(true)
    expect(input.value).toBe('Preserved')
    expect(container.contains(detachedContent)).toBe(true)
    expect(container.contains(added)).toBe(true)
    expect(el.children).toHaveLength(1)
  })

  it('sets named size data attribute', () => {
    const el = document.createElement('um-scroll-shadow') as UmScrollShadow
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const container = el.querySelector('.scroll-shadow') as HTMLElement
    expect(container.dataset.size).toBe('lg')
  })
})
