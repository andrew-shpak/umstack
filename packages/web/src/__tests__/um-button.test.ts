import { describe, it, expect, beforeAll } from 'vitest'
import { UmButton } from '../elements/um-button.js'

beforeAll(() => {
  if (!customElements.get('um-button')) {
    customElements.define('um-button', UmButton)
  }
})

describe('UmButton', () => {
  it('renders a button with btn class', () => {
    const el = document.createElement('um-button') as UmButton
    document.body.appendChild(el)

    const btn = el.querySelector('button.btn')
    expect(btn).toBeTruthy()

    el.remove()
  })

  it('renders default spinner span when loading', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('loading', '')
    el.textContent = 'Save'
    document.body.appendChild(el)

    const spinner = el.querySelector('.btn-spinner')
    expect(spinner).toBeTruthy()
    expect(spinner!.getAttribute('aria-hidden')).toBe('true')

    el.remove()
  })

  it('uses slot="spinner" child as custom spinner when loading', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('loading', '')

    const custom = document.createElement('svg')
    custom.setAttribute('slot', 'spinner')
    custom.setAttribute('data-testid', 'custom-spin')
    el.appendChild(custom)
    el.appendChild(document.createTextNode('Save'))

    document.body.appendChild(el)

    expect(el.querySelector('[data-testid="custom-spin"]')).toBeTruthy()
    expect(el.querySelector('.btn-spinner')).toBeFalsy()

    el.remove()
  })

  it('places spinner at end when spinner-placement=end', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('loading', '')
    el.setAttribute('spinner-placement', 'end')
    el.textContent = 'Save'
    document.body.appendChild(el)

    const btn = el.querySelector('button.btn')!
    const last = btn.lastElementChild
    expect(last?.classList.contains('btn-spinner')).toBe(true)

    el.remove()
  })

  it('attaches pointerdown handler when ripple not disabled', () => {
    const el = document.createElement('um-button') as UmButton
    document.body.appendChild(el)

    const btn = el.querySelector('button.btn') as HTMLButtonElement
    btn.getBoundingClientRect = () => ({ width: 100, height: 40, left: 0, top: 0, right: 100, bottom: 40, x: 0, y: 0, toJSON: () => ({}) })
    btn.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 10, clientY: 10, bubbles: true }))

    expect(btn.querySelector('.ripple')).toBeTruthy()

    el.remove()
  })

  it('skips ripple when disable-ripple set', () => {
    const el = document.createElement('um-button') as UmButton
    el.setAttribute('disable-ripple', '')
    document.body.appendChild(el)

    const btn = el.querySelector('button.btn') as HTMLButtonElement
    btn.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 10, clientY: 10, bubbles: true }))

    expect(btn.querySelector('.ripple')).toBeFalsy()

    el.remove()
  })

  it('omits spinner when not loading even if slot="spinner" provided', () => {
    const el = document.createElement('um-button') as UmButton
    const custom = document.createElement('span')
    custom.setAttribute('slot', 'spinner')
    custom.setAttribute('data-testid', 'custom-spin')
    el.appendChild(custom)
    el.appendChild(document.createTextNode('Save'))
    document.body.appendChild(el)

    expect(el.querySelector('[data-testid="custom-spin"]')).toBeFalsy()
    expect(el.querySelector('.btn-spinner')).toBeFalsy()

    el.remove()
  })
})
