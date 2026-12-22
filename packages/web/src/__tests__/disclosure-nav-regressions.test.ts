import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { UmTabs, UmTabList, UmTab, UmTabPanel } from '../elements/um-tabs.js'
import { UmAccordion, UmAccordionItem } from '../elements/um-accordion.js'
import {
  UmNavbar, UmNavbarBrand, UmNavbarContent, UmNavbarItem, UmNavbarMenuToggle, UmNavbarMenu,
} from '../elements/um-navbar.js'

beforeAll(() => {
  const define = (name: string, ctor: CustomElementConstructor) => {
    if (!customElements.get(name)) customElements.define(name, ctor)
  }
  define('um-tabs', UmTabs)
  define('um-tab-list', UmTabList)
  define('um-tab', UmTab)
  define('um-tab-panel', UmTabPanel)
  define('um-accordion', UmAccordion)
  define('um-accordion-item', UmAccordionItem)
  define('um-navbar', UmNavbar)
  define('um-navbar-brand', UmNavbarBrand)
  define('um-navbar-content', UmNavbarContent)
  define('um-navbar-item', UmNavbarItem)
  define('um-navbar-menu-toggle', UmNavbarMenuToggle)
  define('um-navbar-menu', UmNavbarMenu)
})

afterEach(() => { document.body.replaceChildren() })

const settle = async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve() }

function mount(html: string) {
  const host = document.createElement('div')
  host.innerHTML = html
  document.body.append(host)
  return host
}

function key(target: Element, value: string) {
  const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  return event
}

const TABS = `<um-tabs default-selected-key="a">
  <um-tab-list aria-label="Sections">
    <um-tab tab-id="a"><strong>Alpha</strong></um-tab>
    <um-tab tab-id="b">Beta</um-tab>
    <um-tab tab-id="c">Gamma</um-tab>
  </um-tab-list>
  <um-tab-panel tab-id="a"><input aria-label="Alpha field"></um-tab-panel>
  <um-tab-panel tab-id="b" hidden>Beta panel</um-tab-panel>
  <um-tab-panel tab-id="c" hidden>Gamma panel</um-tab-panel>
</um-tabs>`

function tabButton(root: ParentNode, id: string) {
  return root.querySelector<HTMLButtonElement>(`.tab[data-key="${id}"]`)!
}
function tabPanel(root: ParentNode, id: string) {
  return root.querySelector<HTMLElement>(`.tab-panel[data-key="${id}"]`)!
}
function visiblePanel(panel: HTMLElement) {
  return !panel.hidden && !panel.closest<HTMLElement>('um-tab-panel')!.hidden
}

describe('UmTabs regressions', () => {
  it('keeps tab labels when tab attributes change', async () => {
    const host = mount(TABS)
    await settle()
    const tab = host.querySelector('um-tab[tab-id="b"]')!
    tab.setAttribute('disabled', '')
    expect(tabButton(host, 'b').textContent).toBe('Beta')
    expect(tabButton(host, 'b').disabled).toBe(true)
    tab.removeAttribute('disabled')
    expect(tabButton(host, 'b').textContent).toBe('Beta')
    expect(tabButton(host, 'b').disabled).toBe(false)
    host.querySelector('um-tab[tab-id="a"]')!.setAttribute('tab-id', 'z')
    expect(tabButton(host, 'z').querySelector('strong')?.textContent).toBe('Alpha')
  })

  it('keeps structure, content and a single listener after reconnecting', async () => {
    const host = mount(TABS)
    await settle()
    const tabs = host.querySelector('um-tabs')!
    const input = host.querySelector('input')!
    input.value = 'kept'
    tabs.remove()
    host.append(tabs)
    await settle()
    expect(tabs.querySelectorAll('.tabs')).toHaveLength(1)
    expect(tabs.querySelectorAll('[role="tablist"]')).toHaveLength(1)
    expect(tabs.querySelectorAll('.tab')).toHaveLength(3)
    expect(tabButton(tabs, 'a').textContent).toBe('Alpha')
    expect(tabs.querySelector('input')).toBe(input)
    expect(input.value).toBe('kept')
    const events: string[] = []
    tabs.addEventListener('selection-change', e => events.push((e as CustomEvent).detail.key))
    tabButton(tabs, 'b').click()
    expect(events).toEqual(['b'])
  })

  it('uses native hidden for inactive panels and reveals panels authored as hidden', async () => {
    const host = mount(TABS)
    await settle()
    expect(visiblePanel(tabPanel(host, 'a'))).toBe(true)
    expect(tabPanel(host, 'b').hidden).toBe(true)
    expect(tabPanel(host, 'c').hidden).toBe(true)
    tabButton(host, 'b').click()
    expect(visiblePanel(tabPanel(host, 'b'))).toBe(true)
    expect(tabPanel(host, 'b').dataset.hidden).toBeUndefined()
    expect(tabPanel(host, 'a').hidden).toBe(true)
    expect(tabPanel(host, 'a').dataset.hidden).toBe('true')
  })

  it('mirrors the standalone hidden attribute onto the native panel', () => {
    const host = mount('<um-tab-panel tab-id="x" hidden>Content</um-tab-panel>')
    const element = host.querySelector('um-tab-panel')!
    expect(tabPanel(host, 'x').hidden).toBe(true)
    element.removeAttribute('hidden')
    expect(tabPanel(host, 'x').hidden).toBe(false)
    expect(tabPanel(host, 'x').textContent).toBe('Content')
  })

  it('treats selected-key as controlled: clicks request changes without applying them', async () => {
    const host = mount(TABS.replace('default-selected-key="a"', 'selected-key="a"'))
    await settle()
    const tabs = host.querySelector('um-tabs')!
    const events: string[] = []
    tabs.addEventListener('selection-change', e => events.push((e as CustomEvent).detail.key))
    tabButton(host, 'b').click()
    expect(events).toEqual(['b'])
    expect(tabButton(host, 'a').getAttribute('aria-selected')).toBe('true')
    expect(tabButton(host, 'b').getAttribute('aria-selected')).not.toBe('true')
    expect(visiblePanel(tabPanel(host, 'a'))).toBe(true)
    key(tabButton(host, 'a'), 'ArrowRight')
    expect(tabButton(host, 'a').getAttribute('aria-selected')).toBe('true')
    tabs.setAttribute('selected-key', 'b')
    expect(tabButton(host, 'b').getAttribute('aria-selected')).toBe('true')
    expect(visiblePanel(tabPanel(host, 'b'))).toBe(true)
    expect(tabPanel(host, 'a').hidden).toBe(true)
  })

  it('isolates nested tab groups', async () => {
    const host = mount(`<um-tabs default-selected-key="outer1">
      <um-tab-list>
        <um-tab tab-id="outer1">Outer 1</um-tab>
        <um-tab tab-id="outer2">Outer 2</um-tab>
      </um-tab-list>
      <um-tab-panel tab-id="outer1">
        <um-tabs default-selected-key="inner1">
          <um-tab-list>
            <um-tab tab-id="inner1">Inner 1</um-tab>
            <um-tab tab-id="inner2">Inner 2</um-tab>
          </um-tab-list>
          <um-tab-panel tab-id="inner1">Inner one</um-tab-panel>
          <um-tab-panel tab-id="inner2">Inner two</um-tab-panel>
        </um-tabs>
      </um-tab-panel>
      <um-tab-panel tab-id="outer2">Outer two</um-tab-panel>
    </um-tabs>`)
    await settle()
    const outer = host.querySelector('um-tabs')!
    const outerEvents: string[] = []
    outer.addEventListener('selection-change', e => {
      if (e.target === outer) outerEvents.push((e as CustomEvent).detail.key)
    })
    expect(tabButton(host, 'outer1').getAttribute('aria-selected')).toBe('true')
    expect(tabButton(host, 'inner1').getAttribute('aria-selected')).toBe('true')
    tabButton(host, 'inner2').click()
    expect(tabButton(host, 'outer1').getAttribute('aria-selected')).toBe('true')
    expect(visiblePanel(tabPanel(host, 'outer1'))).toBe(true)
    expect(tabButton(host, 'inner2').getAttribute('aria-selected')).toBe('true')
    expect(outerEvents).toEqual([])
    tabButton(host, 'outer1').focus()
    key(tabButton(host, 'outer1'), 'ArrowRight')
    expect(document.activeElement).toBe(tabButton(host, 'outer2'))
    expect(tabButton(host, 'inner2').getAttribute('aria-selected')).toBe('true')
    key(tabButton(host, 'outer2'), 'ArrowRight')
    expect(document.activeElement).toBe(tabButton(host, 'outer1'))
  })

  it('selects tabs that upgrade after the group initialized', async () => {
    const host = mount(`<um-tabs>
      <um-tab-list><um-tab tab-id="a">A</um-tab></um-tab-list>
      <um-tab-panel tab-id="a">A panel</um-tab-panel>
    </um-tabs>`)
    await settle()
    const list = host.querySelector('.tabs-list')!
    const late = document.createElement('um-tab')
    late.setAttribute('tab-id', 'late')
    late.textContent = 'Late'
    list.append(late)
    await settle()
    expect(tabButton(host, 'late').tabIndex).toBe(-1)
    expect(tabButton(host, 'a').getAttribute('aria-selected')).toBe('true')
  })
})

const ACCORDION = `<um-accordion selection-mode="single">
  <um-accordion-item title="First"><p class="slot">First body</p></um-accordion-item>
  <um-accordion-item title="Locked" disabled>Locked body</um-accordion-item>
  <um-accordion-item title="Last">Last body</um-accordion-item>
</um-accordion>`

function triggers(root: ParentNode) {
  return Array.from(root.querySelectorAll<HTMLElement>('.accordion-trigger'))
}

describe('UmAccordion regressions', () => {
  it('keeps slotted content and open state when item attributes change', () => {
    const host = mount(ACCORDION)
    const item = host.querySelector('um-accordion-item')!
    const slot = item.querySelector('.slot')!
    const details = item.querySelector('details')!
    details.open = true
    item.setAttribute('title', 'Renamed')
    item.setAttribute('subtitle', 'Sub')
    expect(item.querySelector('.accordion-title')!.textContent).toBe('Renamed')
    expect(item.querySelector('.accordion-subtitle')!.textContent).toBe('Sub')
    expect(item.querySelector('.slot')).toBe(slot)
    expect(item.querySelector('details')).toBe(details)
    expect(details.open).toBe(true)
    item.removeAttribute('subtitle')
    expect(item.querySelector('.accordion-subtitle')).toBeNull()
  })

  it('keeps items and content after the accordion reconnects', () => {
    const host = mount(ACCORDION)
    const accordion = host.querySelector('um-accordion')!
    const slot = accordion.querySelector('.slot')!
    accordion.remove()
    host.append(accordion)
    expect(accordion.querySelectorAll('.accordion')).toHaveLength(1)
    expect(accordion.querySelectorAll('details')).toHaveLength(3)
    expect(accordion.querySelector('.slot')).toBe(slot)
  })

  it('removes disabled summaries from the tab order and reverts disabled toggles', async () => {
    const host = mount(ACCORDION)
    const locked = triggers(host)[1]!
    expect(locked.getAttribute('tabindex')).toBe('-1')
    expect(locked.getAttribute('aria-disabled')).toBe('true')
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    locked.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
    const details = locked.closest('details')!
    details.open = true
    details.dispatchEvent(new Event('toggle'))
    expect(details.open).toBe(false)
    host.querySelector('um-accordion-item[disabled]')!.removeAttribute('disabled')
    expect(locked.getAttribute('tabindex')).toBe('0')
    expect(locked.hasAttribute('aria-disabled')).toBe(false)
  })

  it('moves focus between enabled triggers with arrows, Home and End', () => {
    const host = mount(ACCORDION)
    const [first, , last] = triggers(host) as [HTMLElement, HTMLElement, HTMLElement]
    first.focus()
    expect(key(first, 'ArrowDown').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(last)
    key(last, 'ArrowDown')
    expect(document.activeElement).toBe(first)
    key(first, 'ArrowUp')
    expect(document.activeElement).toBe(last)
    key(last, 'Home')
    expect(document.activeElement).toBe(first)
    key(first, 'End')
    expect(document.activeElement).toBe(last)
    expect(first.closest('details')!.open).toBe(false)
  })

  it('closes siblings in single mode without affecting nested accordions', () => {
    const host = mount(`<um-accordion selection-mode="single">
      <um-accordion-item title="Outer A">
        <um-accordion selection-mode="single">
          <um-accordion-item title="Inner A">Inner A body</um-accordion-item>
          <um-accordion-item title="Inner B">Inner B body</um-accordion-item>
        </um-accordion>
      </um-accordion-item>
      <um-accordion-item title="Outer B">Outer B body</um-accordion-item>
    </um-accordion>`)
    const details = Array.from(host.querySelectorAll('details'))
    const [outerA, innerA, innerB, outerB] = details as [HTMLDetailsElement, HTMLDetailsElement, HTMLDetailsElement, HTMLDetailsElement]
    const open = (el: HTMLDetailsElement) => { el.open = true; el.dispatchEvent(new Event('toggle')) }
    open(outerA)
    open(innerA)
    expect(outerA.open).toBe(true)
    open(innerB)
    expect(innerA.open).toBe(false)
    expect(outerA.open).toBe(true)
    open(outerB)
    expect(outerA.open).toBe(false)
    expect(innerB.open).toBe(true)
  })
})

const NAVBAR = `<um-navbar>
  <um-navbar-brand><b class="logo">Brand</b></um-navbar-brand>
  <um-navbar-content justify="end">
    <um-navbar-item active><a href="#a">A</a></um-navbar-item>
  </um-navbar-content>
  <um-navbar-menu-toggle></um-navbar-menu-toggle>
  <um-navbar-menu><a href="#m">Menu link</a></um-navbar-menu>
</um-navbar>`

describe('UmNavbar regressions', () => {
  it('keeps content and wrappers stable across reconnects', () => {
    const host = mount(NAVBAR)
    const navbar = host.querySelector('um-navbar')!
    const logo = navbar.querySelector('.logo')!
    navbar.remove()
    host.append(navbar)
    expect(navbar.querySelectorAll('header.navbar')).toHaveLength(1)
    expect(navbar.querySelectorAll('.navbar-container')).toHaveLength(1)
    expect(navbar.querySelectorAll('.navbar-brand')).toHaveLength(1)
    expect(navbar.querySelectorAll('.navbar-content')).toHaveLength(1)
    expect(navbar.querySelectorAll('.navbar-item')).toHaveLength(1)
    expect(navbar.querySelectorAll('.navbar-menu')).toHaveLength(1)
    expect(navbar.querySelectorAll('button.navbar-toggle')).toHaveLength(1)
    expect(navbar.querySelector('.logo')).toBe(logo)
    const events: boolean[] = []
    navbar.addEventListener('toggle', e => events.push((e as CustomEvent).detail.isOpen))
    navbar.querySelector<HTMLButtonElement>('.navbar-toggle')!.click()
    expect(events).toEqual([true])
  })

  it('connects the toggle to the menu and opens it', () => {
    const host = mount(NAVBAR)
    const button = host.querySelector<HTMLButtonElement>('.navbar-toggle')!
    const menu = host.querySelector<HTMLElement>('.navbar-menu')!
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(menu.id).not.toBe('')
    expect(button.getAttribute('aria-controls')).toBe(menu.id)
    button.click()
    expect(host.querySelector('um-navbar-menu')!.hasAttribute('is-open')).toBe(true)
    expect(menu.dataset.open).toBe('true')
    expect(button.getAttribute('aria-expanded')).toBe('true')
    key(menu, 'Escape')
    expect(menu.dataset.open).toBeUndefined()
    expect(button.getAttribute('aria-expanded')).toBe('false')
  })
})
