import { describe, it, expect, beforeAll } from 'vitest'
import { UmSpacer } from '../elements/um-spacer.js'

beforeAll(() => {
  if (!customElements.get('um-spacer')) {
    customElements.define('um-spacer', UmSpacer)
  }
})

describe('UmSpacer', () => {
  it('normalizes numeric sizes and applies detached changes without replacing the spacer', () => {
    const el = document.createElement('um-spacer') as UmSpacer
    el.setAttribute('x', '40')
    el.setAttribute('y', '0')
    document.body.append(el)
    const div = el.querySelector<HTMLElement>('.spacer')!
    expect(div.style.getPropertyValue('--spacer-x')).toBe('40px')
    expect(div.style.getPropertyValue('--spacer-y')).toBe('0px')
    el.remove()
    el.removeAttribute('x')
    el.setAttribute('y', '24')
    document.body.append(el)
    expect(el.querySelector('.spacer')).toBe(div)
    expect(div.style.getPropertyValue('--spacer-x')).toBe('')
    expect(div.style.getPropertyValue('--spacer-y')).toBe('24px')
    el.remove()
  })

  it('renders a div with default attributes', () => {
    const el = document.createElement('um-spacer') as UmSpacer
    document.body.appendChild(el)

    const div = el.querySelector('.spacer') as HTMLDivElement
    expect(div).toBeTruthy()
    expect(div.tagName).toBe('DIV')
    expect(div.getAttribute('aria-hidden')).toBe('true')

    el.remove()
  })

  it('sets --spacer-x and --spacer-y CSS vars', () => {
    const el = document.createElement('um-spacer') as UmSpacer
    el.setAttribute('x', '2rem')
    el.setAttribute('y', '1rem')
    document.body.appendChild(el)

    const div = el.querySelector('.spacer') as HTMLDivElement
    expect(div.style.getPropertyValue('--spacer-x')).toBe('2rem')
    expect(div.style.getPropertyValue('--spacer-y')).toBe('1rem')

    el.remove()
  })

  it('sets data-inline', () => {
    const el = document.createElement('um-spacer') as UmSpacer
    el.setAttribute('inline', '')
    document.body.appendChild(el)

    const div = el.querySelector('.spacer') as HTMLDivElement
    expect('inline' in div.dataset).toBe(true)

    el.remove()
  })

  it('re-renders on attribute change', () => {
    const el = document.createElement('um-spacer') as UmSpacer
    document.body.appendChild(el)

    const div = el.querySelector('.spacer') as HTMLDivElement
    expect(div.style.getPropertyValue('--spacer-x')).toBe('')

    el.setAttribute('x', '3rem')
    expect(div.style.getPropertyValue('--spacer-x')).toBe('3rem')

    el.remove()
  })
})
