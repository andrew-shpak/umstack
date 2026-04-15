import { describe, it, expect, beforeAll } from 'vitest'
import { UmSpinner } from '../elements/um-spinner.js'

beforeAll(() => {
  if (!customElements.get('um-spinner')) {
    customElements.define('um-spinner', UmSpinner)
  }
})

describe('UmSpinner', () => {
  it('renders a div with spinner class and role=status', () => {
    const el = document.createElement('um-spinner') as UmSpinner
    document.body.appendChild(el)

    const div = el.querySelector('.spinner') as HTMLDivElement
    expect(div).toBeTruthy()
    expect(div.getAttribute('role')).toBe('status')
    expect(div.getAttribute('aria-label')).toBe('Loading')

    el.remove()
  })

  it('sets data-variant', () => {
    const el = document.createElement('um-spinner') as UmSpinner
    el.setAttribute('variant', 'gradient')
    document.body.appendChild(el)

    const div = el.querySelector('.spinner') as HTMLDivElement
    expect(div.dataset.variant).toBe('gradient')

    el.remove()
  })

  it('sets data-color', () => {
    const el = document.createElement('um-spinner') as UmSpinner
    el.setAttribute('color', 'primary')
    document.body.appendChild(el)

    const div = el.querySelector('.spinner') as HTMLDivElement
    expect(div.dataset.color).toBe('primary')

    el.remove()
  })

  it('sets data-size', () => {
    const el = document.createElement('um-spinner') as UmSpinner
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const div = el.querySelector('.spinner') as HTMLDivElement
    expect(div.dataset.size).toBe('lg')

    el.remove()
  })

  it('renders wave bars for wave variant', () => {
    const el = document.createElement('um-spinner') as UmSpinner
    el.setAttribute('variant', 'wave')
    document.body.appendChild(el)

    const bars = el.querySelectorAll('.spinner-wave-bar')
    expect(bars.length).toBe(3)

    el.remove()
  })

  it('renders dots for dots variant', () => {
    const el = document.createElement('um-spinner') as UmSpinner
    el.setAttribute('variant', 'dots')
    document.body.appendChild(el)

    const dots = el.querySelectorAll('.spinner-dot')
    expect(dots.length).toBe(3)

    el.remove()
  })

  it('sets custom label and aria-label', () => {
    const el = document.createElement('um-spinner') as UmSpinner
    el.setAttribute('label', 'Saving...')
    document.body.appendChild(el)

    const div = el.querySelector('.spinner') as HTMLDivElement
    expect(div.getAttribute('aria-label')).toBe('Saving...')
    const labelSpan = el.querySelector('.spinner-label')
    expect(labelSpan).toBeTruthy()
    expect(labelSpan!.textContent).toBe('Saving...')

    el.remove()
  })

  it('sets data-disable-animation', () => {
    const el = document.createElement('um-spinner') as UmSpinner
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const div = el.querySelector('.spinner') as HTMLDivElement
    expect('disableAnimation' in div.dataset).toBe(true)

    el.remove()
  })

  it('re-renders on attribute change', () => {
    const el = document.createElement('um-spinner') as UmSpinner
    document.body.appendChild(el)

    expect(el.querySelectorAll('.spinner-wave-bar').length).toBe(0)

    el.setAttribute('variant', 'wave')
    expect(el.querySelectorAll('.spinner-wave-bar').length).toBe(3)

    el.remove()
  })
})
