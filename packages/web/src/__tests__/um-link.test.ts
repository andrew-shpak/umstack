import { describe, it, expect, beforeAll } from 'vitest'
import { UmLink } from '../elements/um-link.js'

beforeAll(() => {
  if (!customElements.get('um-link')) {
    customElements.define('um-link', UmLink)
  }
})

describe('UmLink', () => {
  it('renders an anchor with link class', () => {
    const el = document.createElement('um-link') as UmLink
    document.body.appendChild(el)

    const anchor = el.querySelector('a.link')
    expect(anchor).toBeTruthy()

    el.remove()
  })

  it('sets href on the anchor', () => {
    const el = document.createElement('um-link') as UmLink
    el.setAttribute('href', 'https://example.com')
    document.body.appendChild(el)

    const anchor = el.querySelector('a') as HTMLAnchorElement
    expect(anchor.href).toContain('example.com')

    el.remove()
  })

  it('sets data-color', () => {
    const el = document.createElement('um-link') as UmLink
    el.setAttribute('color', 'danger')
    document.body.appendChild(el)

    const anchor = el.querySelector('a') as HTMLAnchorElement
    expect(anchor.dataset.color).toBe('danger')

    el.remove()
  })

  it('sets data-size', () => {
    const el = document.createElement('um-link') as UmLink
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const anchor = el.querySelector('a') as HTMLAnchorElement
    expect(anchor.dataset.size).toBe('lg')

    el.remove()
  })

  it('sets data-underline', () => {
    const el = document.createElement('um-link') as UmLink
    el.setAttribute('underline', 'always')
    document.body.appendChild(el)

    const anchor = el.querySelector('a') as HTMLAnchorElement
    expect(anchor.dataset.underline).toBe('always')

    el.remove()
  })

  it('sets data-block', () => {
    const el = document.createElement('um-link') as UmLink
    el.setAttribute('block', '')
    document.body.appendChild(el)

    const anchor = el.querySelector('a') as HTMLAnchorElement
    expect('block' in anchor.dataset).toBe(true)

    el.remove()
  })

  it('handles disabled state', () => {
    const el = document.createElement('um-link') as UmLink
    el.setAttribute('href', 'https://example.com')
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const anchor = el.querySelector('a') as HTMLAnchorElement
    expect(anchor.dataset.disabled).toBe('true')
    expect(anchor.getAttribute('aria-disabled')).toBe('true')
    expect(anchor.tabIndex).toBe(-1)
    expect(anchor.hasAttribute('href')).toBe(false)

    el.remove()
  })

  it('adds external attributes', () => {
    const el = document.createElement('um-link') as UmLink
    el.setAttribute('href', 'https://example.com')
    el.setAttribute('external', '')
    document.body.appendChild(el)

    const anchor = el.querySelector('a') as HTMLAnchorElement
    expect(anchor.target).toBe('_blank')
    expect(anchor.rel).toBe('noreferrer')

    el.remove()
  })

  it('shows anchor icon for external links by default', () => {
    const el = document.createElement('um-link') as UmLink
    el.setAttribute('external', '')
    document.body.appendChild(el)

    const icon = el.querySelector('.link-icon')
    expect(icon).toBeTruthy()

    el.remove()
  })

  it('hides anchor icon when show-anchor-icon=false', () => {
    const el = document.createElement('um-link') as UmLink
    el.setAttribute('external', '')
    el.setAttribute('show-anchor-icon', 'false')
    document.body.appendChild(el)

    const icon = el.querySelector('.link-icon')
    expect(icon).toBeFalsy()

    el.remove()
  })

  it('sets data-disable-animation', () => {
    const el = document.createElement('um-link') as UmLink
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const anchor = el.querySelector('a') as HTMLAnchorElement
    expect('disableAnimation' in anchor.dataset).toBe(true)

    el.remove()
  })
})
