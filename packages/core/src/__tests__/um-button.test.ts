import { describe, it, expect, beforeAll } from 'vitest'
import { UmButton } from '../elements/um-button.js'
import { UmButtonGroup } from '../elements/um-button-group.js'

beforeAll(() => {
  if (!customElements.get('um-button')) {
    customElements.define('um-button', UmButton)
  }
  if (!customElements.get('um-button-group')) {
    customElements.define('um-button-group', UmButtonGroup)
  }
})

describe('UmButton', () => {
  it('renders a button with default attributes', () => {
    const el = document.createElement('um-button') as UmButton
    el.textContent = 'Click me'
    document.body.appendChild(el)

    const btn = el.querySelector('.btn') as HTMLButtonElement
    expect(btn).toBeTruthy()
    expect(btn.tagName).toBe('BUTTON')
    expect(btn.dataset.variant).toBe('flat')
    expect(btn.dataset.color).toBe('default')
    expect(btn.dataset.size).toBe('md')
    expect(btn.textContent).toBe('Click me')

    el.remove()
  })

  it('renders with custom variant, color, size', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('variant', 'solid')
    el.setAttribute('color', 'primary')
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const btn = el.querySelector('.btn') as HTMLElement
    expect(btn.dataset.variant).toBe('solid')
    expect(btn.dataset.color).toBe('primary')
    expect(btn.dataset.size).toBe('lg')

    el.remove()
  })

  it('renders an anchor when href is set', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('href', 'https://example.com')
    el.textContent = 'Link'
    document.body.appendChild(el)

    const anchor = el.querySelector('.btn') as HTMLAnchorElement
    expect(anchor.tagName).toBe('A')
    expect(anchor.href).toBe('https://example.com/')

    el.remove()
  })

  it('renders disabled button', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const btn = el.querySelector('.btn') as HTMLButtonElement
    expect(btn.disabled).toBe(true)

    el.remove()
  })

  it('renders disabled anchor with aria-disabled', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('href', 'https://example.com')
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const anchor = el.querySelector('.btn') as HTMLAnchorElement
    expect(anchor.getAttribute('aria-disabled')).toBe('true')
    expect(anchor.getAttribute('tabindex')).toBe('-1')

    el.remove()
  })

  it('renders loading state with spinner', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('loading', '')
    el.textContent = 'Save'
    document.body.appendChild(el)

    const btn = el.querySelector('.btn') as HTMLButtonElement
    expect(btn.dataset.loading).toBe('true')
    expect(btn.getAttribute('aria-busy')).toBe('true')
    expect(btn.disabled).toBe(true)

    const spinner = btn.querySelector('.btn-spinner')
    expect(spinner).toBeTruthy()

    el.remove()
  })

  it('places spinner at end when spinner-placement="end"', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('loading', '')
    el.setAttribute('spinner-placement', 'end')
    el.textContent = 'Save'
    document.body.appendChild(el)

    const btn = el.querySelector('.btn') as HTMLElement
    const children = Array.from(btn.childNodes)
    const spinnerIndex = children.findIndex(
      (n) => n instanceof HTMLElement && n.classList.contains('btn-spinner')
    )
    // Spinner should be last
    expect(spinnerIndex).toBe(children.length - 1)

    el.remove()
  })

  it('sets data-full-width', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('full-width', '')
    document.body.appendChild(el)

    const btn = el.querySelector('.btn') as HTMLElement
    expect('fullWidth' in btn.dataset).toBe(true)

    el.remove()
  })

  it('sets data-icon-only', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('icon-only', '')
    document.body.appendChild(el)

    const btn = el.querySelector('.btn') as HTMLElement
    expect('iconOnly' in btn.dataset).toBe(true)

    el.remove()
  })

  it('sets data-radius', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('radius', 'full')
    document.body.appendChild(el)

    const btn = el.querySelector('.btn') as HTMLElement
    expect(btn.dataset.radius).toBe('full')

    el.remove()
  })

  it('re-renders on attribute change', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('variant', 'solid')
    document.body.appendChild(el)

    let btn = el.querySelector('.btn') as HTMLElement
    expect(btn.dataset.variant).toBe('solid')

    el.setAttribute('variant', 'bordered')
    btn = el.querySelector('.btn') as HTMLElement
    expect(btn.dataset.variant).toBe('bordered')

    el.remove()
  })

  it('sets data-disable-animation', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const btn = el.querySelector('.btn') as HTMLElement
    expect('disableAnimation' in btn.dataset).toBe(true)

    el.remove()
  })
})
