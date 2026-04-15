import { describe, it, expect, beforeAll } from 'vitest'
import { UmDivider } from '../elements/um-divider.js'

beforeAll(() => {
  if (!customElements.get('um-divider')) {
    customElements.define('um-divider', UmDivider)
  }
})

describe('UmDivider', () => {
  it('renders an hr with default attributes', () => {
    const el = document.createElement('um-divider') as UmDivider
    document.body.appendChild(el)

    const hr = el.querySelector('.divider') as HTMLHRElement
    expect(hr).toBeTruthy()
    expect(hr.tagName).toBe('HR')
    expect(hr.getAttribute('role')).toBe('separator')
    expect(hr.getAttribute('aria-orientation')).toBe('horizontal')

    el.remove()
  })

  it('renders with vertical orientation', () => {
    const el = document.createElement('um-divider') as UmDivider
    el.setAttribute('orientation', 'vertical')
    document.body.appendChild(el)

    const hr = el.querySelector('.divider') as HTMLHRElement
    expect(hr.dataset.orientation).toBe('vertical')
    expect(hr.getAttribute('aria-orientation')).toBe('vertical')

    el.remove()
  })

  it('renders with color', () => {
    const el = document.createElement('um-divider') as UmDivider
    el.setAttribute('color', 'primary')
    document.body.appendChild(el)

    const hr = el.querySelector('.divider') as HTMLHRElement
    expect(hr.dataset.color).toBe('primary')

    el.remove()
  })

  it('re-renders on attribute change', () => {
    const el = document.createElement('um-divider') as UmDivider
    document.body.appendChild(el)

    let hr = el.querySelector('.divider') as HTMLHRElement
    expect(hr.getAttribute('aria-orientation')).toBe('horizontal')

    el.setAttribute('orientation', 'vertical')
    hr = el.querySelector('.divider') as HTMLHRElement
    expect(hr.dataset.orientation).toBe('vertical')
    expect(hr.getAttribute('aria-orientation')).toBe('vertical')

    el.remove()
  })
})
