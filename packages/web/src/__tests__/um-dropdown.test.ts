import { afterEach, describe, it, expect, beforeAll } from 'vitest'
import { UmDropdown, UmDropdownItem } from '../elements/um-dropdown.js'

beforeAll(() => {
  if (!customElements.get('um-dropdown')) {
    customElements.define('um-dropdown', UmDropdown)
  }
  if (!customElements.get('um-dropdown-item')) {
    customElements.define('um-dropdown-item', UmDropdownItem)
  }
})
afterEach(() => document.body.replaceChildren())

describe('UmDropdown', () => {
  it('renders trigger and menu elements', () => {
    const el = document.createElement('um-dropdown') as UmDropdown
    document.body.appendChild(el)

    const trigger = el.querySelector('.dropdown-trigger') as HTMLElement
    expect(trigger).toBeTruthy()
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu')

    const menu = el.querySelector('.dropdown') as HTMLElement
    expect(menu).toBeTruthy()
    expect(menu.getAttribute('role')).toBe('menu')

    el.remove()
  })

  it('uses auto popover mode when not controlled', () => {
    const el = document.createElement('um-dropdown') as UmDropdown
    document.body.appendChild(el)

    const menu = el.querySelector('.dropdown') as HTMLElement
    expect(menu.getAttribute('popover')).toBe('auto')

    el.remove()
  })

  it('uses manual popover mode when controlled', () => {
    const el = document.createElement('um-dropdown') as UmDropdown
    el.setAttribute('open', '')
    document.body.appendChild(el)

    const menu = el.querySelector('.dropdown') as HTMLElement
    expect(menu.getAttribute('popover')).toBe('manual')

    el.remove()
  })

  it('sets disable-animation data attribute', () => {
    const el = document.createElement('um-dropdown') as UmDropdown
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const menu = el.querySelector('.dropdown') as HTMLElement
    expect(menu.dataset.disableAnimation).toBe('')

    el.remove()
  })

  it('links trigger and menu with aria attributes', () => {
    const el = document.createElement('um-dropdown') as UmDropdown
    document.body.appendChild(el)

    const trigger = el.querySelector('.dropdown-trigger') as HTMLElement
    const menu = el.querySelector('.dropdown') as HTMLElement
    expect(trigger.getAttribute('aria-controls')).toBe(menu.id)
    expect(menu.getAttribute('aria-labelledby')).toBe(trigger.id)

    el.remove()
  })
})

describe('UmDropdownItem', () => {
  it('renders dropdown item with role', () => {
    const el = document.createElement('um-dropdown-item') as UmDropdownItem
    el.textContent = 'Item'
    document.body.appendChild(el)

    const item = el.querySelector('.dropdown-item') as HTMLElement
    expect(item).toBeInstanceOf(HTMLButtonElement)
    expect((item as HTMLButtonElement).type).toBe('button')
    expect(item.getAttribute('role')).toBe('menuitem')

    el.remove()
  })

  it('sets active state', () => {
    const el = document.createElement('um-dropdown-item') as UmDropdownItem
    el.setAttribute('active', '')
    document.body.appendChild(el)

    const item = el.querySelector('.dropdown-item') as HTMLElement
    expect(item.dataset.active).toBe('true')

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-dropdown-item') as UmDropdownItem
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const item = el.querySelector('.dropdown-item') as HTMLElement
    expect(item.dataset.disabled).toBe('true')
    expect((item as HTMLButtonElement).disabled).toBe(true)
    expect(item.tabIndex).toBe(-1)

    el.remove()
  })

  it('sets danger state', () => {
    const el = document.createElement('um-dropdown-item') as UmDropdownItem
    el.setAttribute('danger', '')
    document.body.appendChild(el)

    const item = el.querySelector('.dropdown-item') as HTMLElement
    expect(item.dataset.danger).toBe('true')

    el.remove()
  })
})
