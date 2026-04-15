import { describe, it, expect, beforeAll } from 'vitest'
import { UmTabs, UmTabList, UmTab, UmTabPanel } from '../elements/um-tabs.js'

beforeAll(() => {
  if (!customElements.get('um-tabs')) {
    customElements.define('um-tabs', UmTabs)
    customElements.define('um-tab-list', UmTabList)
    customElements.define('um-tab', UmTab)
    customElements.define('um-tab-panel', UmTabPanel)
  }
})

describe('UmTabs', () => {
  it('renders tabs wrapper', () => {
    const el = document.createElement('um-tabs') as UmTabs
    document.body.appendChild(el)

    const tabs = el.querySelector('.tabs')
    expect(tabs).toBeTruthy()

    el.remove()
  })

  it('sets variant attribute', () => {
    const el = document.createElement('um-tabs') as UmTabs
    el.setAttribute('variant', 'bordered')
    document.body.appendChild(el)

    const tabs = el.querySelector('.tabs') as HTMLElement
    expect(tabs.dataset.variant).toBe('bordered')

    el.remove()
  })

  it('sets color attribute', () => {
    const el = document.createElement('um-tabs') as UmTabs
    el.setAttribute('color', 'primary')
    document.body.appendChild(el)

    const tabs = el.querySelector('.tabs') as HTMLElement
    expect(tabs.dataset.color).toBe('primary')

    el.remove()
  })

  it('sets size and radius', () => {
    const el = document.createElement('um-tabs') as UmTabs
    el.setAttribute('size', 'lg')
    el.setAttribute('radius', 'full')
    document.body.appendChild(el)

    const tabs = el.querySelector('.tabs') as HTMLElement
    expect(tabs.dataset.size).toBe('lg')
    expect(tabs.dataset.radius).toBe('full')

    el.remove()
  })
})

describe('UmTabList', () => {
  it('renders tablist with role', () => {
    const el = document.createElement('um-tab-list') as UmTabList
    document.body.appendChild(el)

    const list = el.querySelector('.tabs-list')
    expect(list).toBeTruthy()
    expect(list!.getAttribute('role')).toBe('tablist')

    el.remove()
  })
})

describe('UmTab', () => {
  it('renders tab button with role', () => {
    const el = document.createElement('um-tab') as UmTab
    el.setAttribute('tab-id', 'one')
    el.textContent = 'Tab 1'
    document.body.appendChild(el)

    const btn = el.querySelector('.tab')
    expect(btn).toBeTruthy()
    expect(btn!.getAttribute('role')).toBe('tab')
    expect(btn!.id).toBe('tab-one')

    el.remove()
  })

  it('sets selected state', () => {
    const el = document.createElement('um-tab') as UmTab
    el.setAttribute('tab-id', 'one')
    el.setAttribute('selected', '')
    document.body.appendChild(el)

    const btn = el.querySelector('.tab') as HTMLElement
    expect(btn.dataset.selected).toBe('true')
    expect(btn.getAttribute('aria-selected')).toBe('true')

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-tab') as UmTab
    el.setAttribute('tab-id', 'one')
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const btn = el.querySelector('.tab') as HTMLElement
    expect(btn.dataset.disabled).toBe('true')

    el.remove()
  })
})

describe('UmTabPanel', () => {
  it('renders panel with role', () => {
    const el = document.createElement('um-tab-panel') as UmTabPanel
    el.setAttribute('tab-id', 'one')
    el.textContent = 'Panel content'
    document.body.appendChild(el)

    const panel = el.querySelector('.tab-panel')
    expect(panel).toBeTruthy()
    expect(panel!.getAttribute('role')).toBe('tabpanel')
    expect(panel!.id).toBe('panel-one')

    el.remove()
  })
})
