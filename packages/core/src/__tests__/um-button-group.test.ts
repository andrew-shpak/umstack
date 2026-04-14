import { describe, it, expect, beforeAll } from 'vitest'
import { UmButtonGroup } from '../elements/um-button-group.js'

beforeAll(() => {
  if (!customElements.get('um-button-group')) {
    customElements.define('um-button-group', UmButtonGroup)
  }
})

describe('UmButtonGroup', () => {
  it('sets class and role', () => {
    const el = document.createElement('um-button-group') as UmButtonGroup
    document.body.appendChild(el)

    expect(el.className).toBe('btn-group')
    expect(el.getAttribute('role')).toBe('group')

    el.remove()
  })

  it('sets data-variant, data-color, data-size', () => {
    const el = document.createElement('um-button-group') as UmButtonGroup
    el.setAttribute('variant', 'bordered')
    el.setAttribute('color', 'primary')
    el.setAttribute('size', 'sm')
    document.body.appendChild(el)

    expect(el.dataset.variant).toBe('bordered')
    expect(el.dataset.color).toBe('primary')
    expect(el.dataset.size).toBe('sm')

    el.remove()
  })

  it('sets data-full-width', () => {
    const el = document.createElement('um-button-group') as UmButtonGroup
    el.setAttribute('full-width', '')
    document.body.appendChild(el)

    expect('fullWidth' in el.dataset).toBe(true)

    el.remove()
  })

  it('syncs attributes on change', () => {
    const el = document.createElement('um-button-group') as UmButtonGroup
    document.body.appendChild(el)

    expect(el.dataset.variant).toBeUndefined()

    el.setAttribute('variant', 'solid')
    expect(el.dataset.variant).toBe('solid')

    el.removeAttribute('variant')
    expect(el.dataset.variant).toBeUndefined()

    el.remove()
  })
})
