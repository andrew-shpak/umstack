import { describe, it, expect, beforeAll } from 'vitest'
import { UmMenu, UmMenuItem, UmMenuSection, UmMenuDivider } from '../elements/um-menu.js'

beforeAll(() => {
  if (!customElements.get('um-menu')) {
    customElements.define('um-menu', UmMenu)
  }
  if (!customElements.get('um-menu-item')) {
    customElements.define('um-menu-item', UmMenuItem)
  }
  if (!customElements.get('um-menu-section')) {
    customElements.define('um-menu-section', UmMenuSection)
  }
  if (!customElements.get('um-menu-divider')) {
    customElements.define('um-menu-divider', UmMenuDivider)
  }
})

describe('UmMenu', () => {
  it('renders menu with role', () => {
    const el = document.createElement('um-menu') as UmMenu
    document.body.appendChild(el)

    const wrapper = el.querySelector('.menu') as HTMLElement
    expect(wrapper).toBeTruthy()
    expect(wrapper.getAttribute('role')).toBe('menu')

    el.remove()
  })
})

describe('UmMenuItem', () => {
  it('sets active state', () => {
    const el = document.createElement('um-menu-item') as UmMenuItem
    el.setAttribute('active', '')
    document.body.appendChild(el)

    const item = el.querySelector('.menu-item') as HTMLElement
    expect(item.dataset.active).toBe('true')

    el.remove()
  })

  it('sets selected state', () => {
    const el = document.createElement('um-menu-item') as UmMenuItem
    el.setAttribute('selected', '')
    document.body.appendChild(el)

    const item = el.querySelector('.menu-item') as HTMLElement
    expect(item.dataset.selected).toBe('true')

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-menu-item') as UmMenuItem
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const item = el.querySelector('.menu-item') as HTMLElement
    expect(item.dataset.disabled).toBe('true')
    expect(item.tabIndex).toBe(-1)

    el.remove()
  })

  it('sets danger state', () => {
    const el = document.createElement('um-menu-item') as UmMenuItem
    el.setAttribute('danger', '')
    document.body.appendChild(el)

    const item = el.querySelector('.menu-item') as HTMLElement
    expect(item.dataset.danger).toBe('true')

    el.remove()
  })
})

describe('UmMenuSection', () => {
  it('renders section title', () => {
    const el = document.createElement('um-menu-section') as UmMenuSection
    el.setAttribute('title', 'Actions')
    document.body.appendChild(el)

    const title = el.querySelector('.menu-section-title') as HTMLElement
    expect(title).toBeTruthy()
    expect(title.textContent).toBe('Actions')

    el.remove()
  })
})

describe('UmMenuDivider', () => {
  it('renders divider with role separator', () => {
    const el = document.createElement('um-menu-divider') as UmMenuDivider
    document.body.appendChild(el)

    const divider = el.querySelector('.menu-divider') as HTMLElement
    expect(divider).toBeTruthy()
    expect(divider.getAttribute('role')).toBe('separator')

    el.remove()
  })
})
