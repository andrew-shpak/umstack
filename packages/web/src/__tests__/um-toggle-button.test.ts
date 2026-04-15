import { describe, it, expect, beforeAll } from 'vitest'
import { UmToggleButton } from '../elements/um-toggle-button.js'
import { UmToggleButtonGroup } from '../elements/um-toggle-button-group.js'

beforeAll(() => {
  if (!customElements.get('um-toggle-button')) {
    customElements.define('um-toggle-button', UmToggleButton)
  }
  if (!customElements.get('um-toggle-button-group')) {
    customElements.define('um-toggle-button-group', UmToggleButtonGroup)
  }
})

describe('UmToggleButton', () => {
  it('renders a button with toggle-btn class', () => {
    const el = document.createElement('um-toggle-button') as UmToggleButton
    document.body.appendChild(el)

    const btn = el.querySelector('button.toggle-btn')
    expect(btn).toBeTruthy()
    expect(btn!.getAttribute('type')).toBe('button')

    el.remove()
  })

  it('sets default data attributes', () => {
    const el = document.createElement('um-toggle-button') as UmToggleButton
    document.body.appendChild(el)

    const btn = el.querySelector('button') as HTMLButtonElement
    expect(btn.dataset.variant).toBe('default')
    expect(btn.dataset.color).toBe('default')
    expect(btn.dataset.size).toBe('md')

    el.remove()
  })

  it('sets custom variant, color, size', () => {
    const el = document.createElement('um-toggle-button') as UmToggleButton
    el.setAttribute('variant', 'ghost')
    el.setAttribute('color', 'primary')
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const btn = el.querySelector('button') as HTMLButtonElement
    expect(btn.dataset.variant).toBe('ghost')
    expect(btn.dataset.color).toBe('primary')
    expect(btn.dataset.size).toBe('lg')

    el.remove()
  })

  it('sets selected state with aria-pressed', () => {
    const el = document.createElement('um-toggle-button') as UmToggleButton
    el.setAttribute('selected', '')
    document.body.appendChild(el)

    const btn = el.querySelector('button') as HTMLButtonElement
    expect(btn.dataset.selected).toBe('true')
    expect(btn.getAttribute('aria-pressed')).toBe('true')

    el.remove()
  })

  it('sets aria-pressed=false when not selected', () => {
    const el = document.createElement('um-toggle-button') as UmToggleButton
    document.body.appendChild(el)

    const btn = el.querySelector('button') as HTMLButtonElement
    expect(btn.getAttribute('aria-pressed')).toBe('false')
    expect(btn.dataset.selected).toBeUndefined()

    el.remove()
  })

  it('handles disabled state', () => {
    const el = document.createElement('um-toggle-button') as UmToggleButton
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const btn = el.querySelector('button') as HTMLButtonElement
    expect(btn.disabled).toBe(true)
    expect(btn.dataset.disabled).toBe('true')

    el.remove()
  })

  it('sets data-icon-only', () => {
    const el = document.createElement('um-toggle-button') as UmToggleButton
    el.setAttribute('icon-only', '')
    document.body.appendChild(el)

    const btn = el.querySelector('button') as HTMLButtonElement
    expect('iconOnly' in btn.dataset).toBe(true)

    el.remove()
  })

  it('sets data-disable-animation', () => {
    const el = document.createElement('um-toggle-button') as UmToggleButton
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const btn = el.querySelector('button') as HTMLButtonElement
    expect('disableAnimation' in btn.dataset).toBe(true)

    el.remove()
  })

  it('syncs attributes on change', () => {
    const el = document.createElement('um-toggle-button') as UmToggleButton
    document.body.appendChild(el)

    const btn = el.querySelector('button') as HTMLButtonElement
    expect(btn.getAttribute('aria-pressed')).toBe('false')

    el.setAttribute('selected', '')
    expect(btn.getAttribute('aria-pressed')).toBe('true')

    el.removeAttribute('selected')
    expect(btn.getAttribute('aria-pressed')).toBe('false')

    el.remove()
  })
})

describe('UmToggleButtonGroup', () => {
  it('sets class and role', () => {
    const el = document.createElement('um-toggle-button-group') as UmToggleButtonGroup
    document.body.appendChild(el)

    expect(el.className).toBe('toggle-btn-group')
    expect(el.getAttribute('role')).toBe('group')

    el.remove()
  })

  it('defaults to horizontal orientation', () => {
    const el = document.createElement('um-toggle-button-group') as UmToggleButtonGroup
    document.body.appendChild(el)

    expect(el.dataset.orientation).toBe('horizontal')

    el.remove()
  })

  it('sets vertical orientation', () => {
    const el = document.createElement('um-toggle-button-group') as UmToggleButtonGroup
    el.setAttribute('orientation', 'vertical')
    document.body.appendChild(el)

    expect(el.dataset.orientation).toBe('vertical')

    el.remove()
  })

  it('handles disabled state', () => {
    const el = document.createElement('um-toggle-button-group') as UmToggleButtonGroup
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    expect(el.dataset.disabled).toBe('true')

    el.remove()
  })

  it('syncs attributes on change', () => {
    const el = document.createElement('um-toggle-button-group') as UmToggleButtonGroup
    document.body.appendChild(el)

    expect(el.dataset.orientation).toBe('horizontal')

    el.setAttribute('orientation', 'vertical')
    expect(el.dataset.orientation).toBe('vertical')

    el.remove()
  })
})
