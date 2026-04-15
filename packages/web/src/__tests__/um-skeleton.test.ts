import { describe, it, expect, beforeAll } from 'vitest'
import { UmSkeleton } from '../elements/um-skeleton.js'

beforeAll(() => {
  if (!customElements.get('um-skeleton')) {
    customElements.define('um-skeleton', UmSkeleton)
  }
})

describe('UmSkeleton', () => {
  it('renders a div with skeleton class', () => {
    const el = document.createElement('um-skeleton') as UmSkeleton
    document.body.appendChild(el)

    const div = el.querySelector('.skeleton') as HTMLDivElement
    expect(div).toBeTruthy()
    expect(div.tagName).toBe('DIV')

    el.remove()
  })

  it('sets data-loaded when loaded attribute is set', () => {
    const el = document.createElement('um-skeleton') as UmSkeleton
    el.setAttribute('loaded', '')
    document.body.appendChild(el)

    const div = el.querySelector('.skeleton') as HTMLDivElement
    expect(div.dataset.loaded).toBe('true')

    el.remove()
  })

  it('sets data-radius', () => {
    const el = document.createElement('um-skeleton') as UmSkeleton
    el.setAttribute('radius', 'full')
    document.body.appendChild(el)

    const div = el.querySelector('.skeleton') as HTMLDivElement
    expect(div.dataset.radius).toBe('full')

    el.remove()
  })

  it('sets data-disable-animation', () => {
    const el = document.createElement('um-skeleton') as UmSkeleton
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const div = el.querySelector('.skeleton') as HTMLDivElement
    expect('disableAnimation' in div.dataset).toBe(true)

    el.remove()
  })

  it('preserves children', () => {
    const el = document.createElement('um-skeleton') as UmSkeleton
    el.textContent = 'Loading content'
    document.body.appendChild(el)

    const div = el.querySelector('.skeleton') as HTMLDivElement
    expect(div.textContent).toBe('Loading content')

    el.remove()
  })

  it('re-renders on attribute change', () => {
    const el = document.createElement('um-skeleton') as UmSkeleton
    document.body.appendChild(el)

    const div = el.querySelector('.skeleton') as HTMLDivElement
    expect(div.dataset.loaded).toBeUndefined()

    el.setAttribute('loaded', '')
    expect(div.dataset.loaded).toBe('true')

    el.remove()
  })
})
