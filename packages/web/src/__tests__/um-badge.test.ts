import { describe, it, expect, beforeAll } from 'vitest'
import { UmBadge } from '../elements/um-badge.js'

beforeAll(() => {
  if (!customElements.get('um-badge')) {
    customElements.define('um-badge', UmBadge)
  }
})

describe('UmBadge', () => {
  it('renders badge wrapper and badge', () => {
    const el = document.createElement('um-badge') as UmBadge
    document.body.appendChild(el)

    const wrapper = el.querySelector('.badge-wrapper')
    expect(wrapper).toBeTruthy()

    const badge = el.querySelector('.badge')
    expect(badge).toBeTruthy()

    el.remove()
  })

  it('sets content text', () => {
    const el = document.createElement('um-badge') as UmBadge
    el.setAttribute('content', '5')
    document.body.appendChild(el)

    const badge = el.querySelector('.badge') as HTMLElement
    expect(badge.textContent).toBe('5')
    expect(badge.dataset.oneChar).toBe('')

    el.remove()
  })

  it('sets variant, color, size', () => {
    const el = document.createElement('um-badge') as UmBadge
    el.setAttribute('variant', 'flat')
    el.setAttribute('color', 'danger')
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const badge = el.querySelector('.badge') as HTMLElement
    expect(badge.dataset.variant).toBe('flat')
    expect(badge.dataset.color).toBe('danger')
    expect(badge.dataset.size).toBe('lg')

    el.remove()
  })

  it('sets placement and shape', () => {
    const el = document.createElement('um-badge') as UmBadge
    el.setAttribute('placement', 'top-left')
    el.setAttribute('shape', 'circle')
    document.body.appendChild(el)

    const badge = el.querySelector('.badge') as HTMLElement
    expect(badge.dataset.placement).toBe('top-left')
    expect(badge.dataset.shape).toBe('circle')

    el.remove()
  })

  it('sets invisible state', () => {
    const el = document.createElement('um-badge') as UmBadge
    el.setAttribute('invisible', '')
    document.body.appendChild(el)

    const badge = el.querySelector('.badge') as HTMLElement
    expect(badge.dataset.invisible).toBe('true')

    el.remove()
  })

  it('renders as dot when dot attribute set', () => {
    const el = document.createElement('um-badge') as UmBadge
    el.setAttribute('dot', '')
    document.body.appendChild(el)

    const badge = el.querySelector('.badge') as HTMLElement
    expect(badge.dataset.dot).toBe('')
    expect(badge.textContent).toBe('')

    el.remove()
  })
})
