import { describe, it, expect, beforeAll } from 'vitest'
import { UmScrollShadow } from '../elements/um-scroll-shadow.js'

beforeAll(() => {
  if (!customElements.get('um-scroll-shadow')) {
    customElements.define('um-scroll-shadow', UmScrollShadow)
  }
})

describe('UmScrollShadow', () => {
  it('renders scroll-shadow container', () => {
    const el = document.createElement('um-scroll-shadow') as UmScrollShadow
    document.body.appendChild(el)

    const container = el.querySelector('.scroll-shadow')
    expect(container).toBeTruthy()

    el.remove()
  })

  it('sets orientation', () => {
    const el = document.createElement('um-scroll-shadow') as UmScrollShadow
    el.setAttribute('orientation', 'vertical')
    document.body.appendChild(el)

    const container = el.querySelector('.scroll-shadow') as HTMLElement
    expect(container.dataset.orientation).toBe('vertical')

    el.remove()
  })

  it('sets size', () => {
    const el = document.createElement('um-scroll-shadow') as UmScrollShadow
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const container = el.querySelector('.scroll-shadow') as HTMLElement
    expect(container.dataset.size).toBe('lg')

    el.remove()
  })

  it('sets hide-scrollbar', () => {
    const el = document.createElement('um-scroll-shadow') as UmScrollShadow
    el.setAttribute('hide-scrollbar', '')
    document.body.appendChild(el)

    const container = el.querySelector('.scroll-shadow') as HTMLElement
    expect(container.dataset.hideScrollbar).toBe('')

    el.remove()
  })

  it('re-renders on attribute change', () => {
    const el = document.createElement('um-scroll-shadow') as UmScrollShadow
    document.body.appendChild(el)

    el.setAttribute('size', 'sm')
    const container = el.querySelector('.scroll-shadow') as HTMLElement
    expect(container.dataset.size).toBe('sm')

    el.remove()
  })
})
