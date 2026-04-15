import { describe, it, expect, beforeAll } from 'vitest'
import { UmListbox, UmListboxItem, UmListboxSection } from '../elements/um-listbox.js'

beforeAll(() => {
  if (!customElements.get('um-listbox')) {
    customElements.define('um-listbox', UmListbox)
  }
  if (!customElements.get('um-listbox-item')) {
    customElements.define('um-listbox-item', UmListboxItem)
  }
  if (!customElements.get('um-listbox-section')) {
    customElements.define('um-listbox-section', UmListboxSection)
  }
})

describe('UmListbox', () => {
  it('renders listbox with role', () => {
    const el = document.createElement('um-listbox') as UmListbox
    document.body.appendChild(el)

    const wrapper = el.querySelector('.listbox') as HTMLElement
    expect(wrapper).toBeTruthy()
    expect(wrapper.getAttribute('role')).toBe('listbox')

    el.remove()
  })

  it('sets aria-multiselectable for multiple mode', () => {
    const el = document.createElement('um-listbox') as UmListbox
    el.setAttribute('selection-mode', 'multiple')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.listbox') as HTMLElement
    expect(wrapper.getAttribute('aria-multiselectable')).toBe('true')

    el.remove()
  })

  it('does not set aria-multiselectable for single mode', () => {
    const el = document.createElement('um-listbox') as UmListbox
    el.setAttribute('selection-mode', 'single')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.listbox') as HTMLElement
    expect(wrapper.getAttribute('aria-multiselectable')).toBeNull()

    el.remove()
  })
})

describe('UmListboxItem', () => {
  it('renders with role option', () => {
    const el = document.createElement('um-listbox-item') as UmListboxItem
    el.textContent = 'Item'
    document.body.appendChild(el)

    const item = el.querySelector('.listbox-item') as HTMLElement
    expect(item).toBeTruthy()
    expect(item.getAttribute('role')).toBe('option')

    el.remove()
  })

  it('sets selected state', () => {
    const el = document.createElement('um-listbox-item') as UmListboxItem
    el.setAttribute('selected', '')
    document.body.appendChild(el)

    const item = el.querySelector('.listbox-item') as HTMLElement
    expect(item.dataset.selected).toBe('true')
    expect(item.getAttribute('aria-selected')).toBe('true')

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-listbox-item') as UmListboxItem
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const item = el.querySelector('.listbox-item') as HTMLElement
    expect(item.dataset.disabled).toBe('true')
    expect(item.tabIndex).toBe(-1)

    el.remove()
  })

  it('sets active state', () => {
    const el = document.createElement('um-listbox-item') as UmListboxItem
    el.setAttribute('active', '')
    document.body.appendChild(el)

    const item = el.querySelector('.listbox-item') as HTMLElement
    expect(item.dataset.active).toBe('true')

    el.remove()
  })
})

describe('UmListboxSection', () => {
  it('renders section with role group', () => {
    const el = document.createElement('um-listbox-section') as UmListboxSection
    document.body.appendChild(el)

    const section = el.querySelector('.listbox-section') as HTMLElement
    expect(section).toBeTruthy()
    expect(section.getAttribute('role')).toBe('group')

    el.remove()
  })

  it('renders section title', () => {
    const el = document.createElement('um-listbox-section') as UmListboxSection
    el.setAttribute('title', 'Group 1')
    document.body.appendChild(el)

    const title = el.querySelector('.listbox-section-title') as HTMLElement
    expect(title).toBeTruthy()
    expect(title.textContent).toBe('Group 1')

    el.remove()
  })
})
