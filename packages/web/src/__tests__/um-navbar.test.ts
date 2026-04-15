import { describe, it, expect, beforeAll } from 'vitest'
import {
  UmNavbar,
  UmNavbarBrand,
  UmNavbarContent,
  UmNavbarItem,
  UmNavbarMenuToggle,
  UmNavbarMenu,
} from '../elements/um-navbar.js'

beforeAll(() => {
  if (!customElements.get('um-navbar')) {
    customElements.define('um-navbar', UmNavbar)
    customElements.define('um-navbar-brand', UmNavbarBrand)
    customElements.define('um-navbar-content', UmNavbarContent)
    customElements.define('um-navbar-item', UmNavbarItem)
    customElements.define('um-navbar-menu-toggle', UmNavbarMenuToggle)
    customElements.define('um-navbar-menu', UmNavbarMenu)
  }
})

describe('UmNavbar', () => {
  it('renders navbar header with container', () => {
    const el = document.createElement('um-navbar') as UmNavbar
    document.body.appendChild(el)

    const header = el.querySelector('.navbar')
    expect(header).toBeTruthy()
    expect(header!.tagName).toBe('HEADER')

    const container = el.querySelector('.navbar-container')
    expect(container).toBeTruthy()

    el.remove()
  })

  it('sets position attribute', () => {
    const el = document.createElement('um-navbar') as UmNavbar
    el.setAttribute('position', 'sticky')
    document.body.appendChild(el)

    const header = el.querySelector('.navbar') as HTMLElement
    expect(header.dataset.position).toBe('sticky')

    el.remove()
  })

  it('sets bordered attribute', () => {
    const el = document.createElement('um-navbar') as UmNavbar
    el.setAttribute('bordered', '')
    document.body.appendChild(el)

    const header = el.querySelector('.navbar') as HTMLElement
    expect(header.dataset.bordered).toBe('')

    el.remove()
  })

  it('sets blurred attribute', () => {
    const el = document.createElement('um-navbar') as UmNavbar
    el.setAttribute('blurred', '')
    document.body.appendChild(el)

    const header = el.querySelector('.navbar') as HTMLElement
    expect(header.dataset.blurred).toBe('')

    el.remove()
  })

  it('sets max-width attribute', () => {
    const el = document.createElement('um-navbar') as UmNavbar
    el.setAttribute('max-width', 'xl')
    document.body.appendChild(el)

    const header = el.querySelector('.navbar') as HTMLElement
    expect(header.dataset.maxWidth).toBe('xl')

    el.remove()
  })
})

describe('UmNavbarBrand', () => {
  it('renders navbar-brand div', () => {
    const el = document.createElement('um-navbar-brand') as UmNavbarBrand
    el.textContent = 'Brand'
    document.body.appendChild(el)

    const brand = el.querySelector('.navbar-brand')
    expect(brand).toBeTruthy()
    expect(brand!.textContent).toBe('Brand')

    el.remove()
  })
})

describe('UmNavbarContent', () => {
  it('renders navbar-content div', () => {
    const el = document.createElement('um-navbar-content') as UmNavbarContent
    document.body.appendChild(el)

    const content = el.querySelector('.navbar-content')
    expect(content).toBeTruthy()

    el.remove()
  })

  it('sets justify attribute', () => {
    const el = document.createElement('um-navbar-content') as UmNavbarContent
    el.setAttribute('justify', 'center')
    document.body.appendChild(el)

    const content = el.querySelector('.navbar-content') as HTMLElement
    expect(content.dataset.justify).toBe('center')

    el.remove()
  })
})

describe('UmNavbarItem', () => {
  it('renders navbar-item div', () => {
    const el = document.createElement('um-navbar-item') as UmNavbarItem
    el.textContent = 'Item'
    document.body.appendChild(el)

    const item = el.querySelector('.navbar-item')
    expect(item).toBeTruthy()
    expect(item!.textContent).toBe('Item')

    el.remove()
  })

  it('sets active attribute', () => {
    const el = document.createElement('um-navbar-item') as UmNavbarItem
    el.setAttribute('active', '')
    document.body.appendChild(el)

    const item = el.querySelector('.navbar-item') as HTMLElement
    expect(item.dataset.active).toBe('true')

    el.remove()
  })
})

describe('UmNavbarMenuToggle', () => {
  it('renders toggle button', () => {
    const el = document.createElement('um-navbar-menu-toggle') as UmNavbarMenuToggle
    document.body.appendChild(el)

    const btn = el.querySelector('.navbar-toggle')
    expect(btn).toBeTruthy()
    expect(btn!.getAttribute('aria-label')).toBe('Toggle navigation')

    el.remove()
  })

  it('sets aria-expanded based on is-open', () => {
    const el = document.createElement('um-navbar-menu-toggle') as UmNavbarMenuToggle
    el.setAttribute('is-open', '')
    document.body.appendChild(el)

    const btn = el.querySelector('.navbar-toggle')
    expect(btn!.getAttribute('aria-expanded')).toBe('true')

    el.remove()
  })
})

describe('UmNavbarMenu', () => {
  it('renders navbar-menu div with role', () => {
    const el = document.createElement('um-navbar-menu') as UmNavbarMenu
    document.body.appendChild(el)

    const menu = el.querySelector('.navbar-menu')
    expect(menu).toBeTruthy()
    expect(menu!.getAttribute('role')).toBe('menu')

    el.remove()
  })

  it('sets open state', () => {
    const el = document.createElement('um-navbar-menu') as UmNavbarMenu
    el.setAttribute('is-open', '')
    document.body.appendChild(el)

    const menu = el.querySelector('.navbar-menu') as HTMLElement
    expect(menu.dataset.open).toBe('true')

    el.remove()
  })
})
