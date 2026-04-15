import { describe, it, expect, beforeAll } from 'vitest'
import { UmBreadcrumbs, UmBreadcrumbItem } from '../elements/um-breadcrumbs.js'

beforeAll(() => {
  if (!customElements.get('um-breadcrumbs')) {
    customElements.define('um-breadcrumbs', UmBreadcrumbs)
    customElements.define('um-breadcrumb-item', UmBreadcrumbItem)
  }
})

describe('UmBreadcrumbs', () => {
  it('renders nav with breadcrumbs list', () => {
    const el = document.createElement('um-breadcrumbs') as UmBreadcrumbs
    document.body.appendChild(el)

    const nav = el.querySelector('nav')
    expect(nav).toBeTruthy()
    expect(nav!.getAttribute('aria-label')).toBe('Breadcrumb')

    const ol = el.querySelector('.breadcrumbs')
    expect(ol).toBeTruthy()

    el.remove()
  })

  it('sets size, color, underline attributes', () => {
    const el = document.createElement('um-breadcrumbs') as UmBreadcrumbs
    el.setAttribute('size', 'lg')
    el.setAttribute('color', 'primary')
    el.setAttribute('underline', 'hover')
    document.body.appendChild(el)

    const ol = el.querySelector('.breadcrumbs') as HTMLElement
    expect(ol.dataset.size).toBe('lg')
    expect(ol.dataset.color).toBe('primary')
    expect(ol.dataset.underline).toBe('hover')

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-breadcrumbs') as UmBreadcrumbs
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const ol = el.querySelector('.breadcrumbs') as HTMLElement
    expect(ol.dataset.disabled).toBe('true')

    el.remove()
  })
})

describe('UmBreadcrumbItem', () => {
  it('renders item with link when href is set', () => {
    const el = document.createElement('um-breadcrumb-item') as UmBreadcrumbItem
    el.setAttribute('href', '/home')
    el.textContent = 'Home'
    document.body.appendChild(el)

    const link = el.querySelector('.breadcrumb-link') as HTMLAnchorElement
    expect(link).toBeTruthy()
    expect(link.href).toContain('/home')

    el.remove()
  })

  it('renders span when no href', () => {
    const el = document.createElement('um-breadcrumb-item') as UmBreadcrumbItem
    el.textContent = 'Current'
    document.body.appendChild(el)

    const span = el.querySelector('span')
    expect(span).toBeTruthy()

    el.remove()
  })

  it('marks current item with data-current', () => {
    const el = document.createElement('um-breadcrumb-item') as UmBreadcrumbItem
    el.setAttribute('current', '')
    el.textContent = 'Current Page'
    document.body.appendChild(el)

    const li = el.querySelector('.breadcrumb-item') as HTMLElement
    expect(li.dataset.current).toBe('')
    expect(li.getAttribute('aria-current')).toBe('page')

    el.remove()
  })

  it('hides separator on current item', () => {
    const el = document.createElement('um-breadcrumb-item') as UmBreadcrumbItem
    el.setAttribute('current', '')
    el.textContent = 'Current'
    document.body.appendChild(el)

    const sep = el.querySelector('.breadcrumb-separator')
    expect(sep).toBeNull()

    el.remove()
  })

  it('shows separator on non-current items', () => {
    const el = document.createElement('um-breadcrumb-item') as UmBreadcrumbItem
    el.setAttribute('href', '/test')
    el.textContent = 'Test'
    document.body.appendChild(el)

    const sep = el.querySelector('.breadcrumb-separator')
    expect(sep).toBeTruthy()

    el.remove()
  })
})
