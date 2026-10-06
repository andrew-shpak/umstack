import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import type { CollectionOptions } from '@umstack/core'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { Dropdown, DropdownItem } from '../dropdown.js'
import { Listbox, ListboxItem } from '../listbox.js'
import { Menu, MenuItem } from '../menu.js'

let root: ReturnType<typeof createRoot>
let openPopovers = new WeakSet<HTMLElement>()
const prototype = HTMLElement.prototype
const originalShow = Object.getOwnPropertyDescriptor(prototype, 'showPopover')
const originalHide = Object.getOwnPropertyDescriptor(prototype, 'hidePopover')
const originalMatches = Object.getOwnPropertyDescriptor(prototype, 'matches')
const matches = prototype.matches

beforeAll(() => {
  // jsdom has no popover top layer. This models native state and toggle events;
  // it does not assert browser visibility, light dismissal, or focus behavior.
  Object.defineProperty(prototype, 'matches', { configurable: true, value(this: HTMLElement, selector: string) {
    return selector === ':popover-open' ? openPopovers.has(this) : matches.call(this, selector)
  } })
  for (const [method, state] of [['showPopover', 'open'], ['hidePopover', 'closed']] as const) {
    Object.defineProperty(prototype, method, { configurable: true, value(this: HTMLElement) {
      if (openPopovers.has(this) === (state === 'open')) return
      if (state === 'open') openPopovers.add(this)
      else openPopovers.delete(this)
      const event = new Event('toggle')
      Object.defineProperty(event, 'newState', { value: state })
      this.dispatchEvent(event)
    } })
  }
})

afterEach(() => {
  root?.dispose()
  document.body.replaceChildren()
  openPopovers = new WeakSet()
})

afterAll(() => {
  for (const [name, descriptor] of [['showPopover', originalShow], ['hidePopover', originalHide], ['matches', originalMatches]] as const) {
    if (descriptor) Object.defineProperty(prototype, name, descriptor)
    else Reflect.deleteProperty(prototype, name)
  }
})

function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}

function press(node: Element, key: string, options: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options })
  node.dispatchEvent(event)
  root.flush()
  return event
}

describe.each(['listbox', 'menu'] as const)('Remix %s navigation boundaries', kind => {
  const Collection = kind === 'menu' ? Menu : Listbox
  const Item = kind === 'menu' ? MenuItem : ListboxItem
  const selectedAttribute = kind === 'menu' ? 'aria-checked' : 'aria-selected'
  const items = (container: Element) => [...container.querySelectorAll<HTMLElement>('[data-collection-item]')]

  function view(props: CollectionOptions = {}) {
    return <Collection label="Actions" {...props}>
      <Item value="first">First</Item>
      <Item value="disabled" disabled>Unavailable</Item>
      <Item value="last">Last</Item>
    </Collection>
  }

  it('honors horizontal RTL arrows and non-looping ends without selecting during navigation', () => {
    const selection = vi.fn()
    const container = mount(view({ orientation: 'horizontal', loop: false, selectionMode: 'single', onSelectionChange: selection }))
    const collection = container.querySelector<HTMLElement>('[data-collection]')!
    collection.style.direction = 'rtl'
    const nodes = items(container)
    nodes[0]!.focus()
    expect(press(nodes[0]!, 'ArrowRight').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(nodes[0])
    press(nodes[0]!, 'ArrowLeft')
    expect(document.activeElement).toBe(nodes[kind === 'menu' ? 1 : 2])
    press(document.activeElement!, 'End')
    press(nodes[2]!, 'ArrowLeft')
    expect(document.activeElement).toBe(nodes[2])
    expect(press(nodes[2]!, 'ArrowDown').defaultPrevented).toBe(false)
    expect(collection.getAttribute('aria-orientation')).toBe('horizontal')
    expect(selection).not.toHaveBeenCalled()
    expect(nodes.every(node => node.getAttribute(selectedAttribute) === 'false')).toBe(true)
  })

  it('ignores interactive descendants and nested collection events', () => {
    const action = vi.fn()
    const nestedAction = vi.fn()
    const container = mount(<Collection label="Outer" onAction={action}>
      <Item value="outer"><button>Embedded button</button></Item>
      <Collection label="Inner" onAction={nestedAction}><Item value="inner">Inner action</Item></Collection>
    </Collection>)
    const embedded = container.querySelector('button')!
    embedded.click()
    press(embedded, 'Enter')
    const inner = container.querySelector<HTMLElement>('[data-key="inner"]')!
    inner.click()
    root.flush()
    expect(action).not.toHaveBeenCalled()
    expect(nestedAction).toHaveBeenCalledExactlyOnceWith('inner')
    expect(container.querySelectorAll('[data-key="outer"][tabindex="0"]')).toHaveLength(1)
    expect(container.querySelectorAll('[data-key="inner"][tabindex="0"]')).toHaveLength(1)
  })

  it('blocks a disabled collection and restores its tab stop when enabled', () => {
    const selection = vi.fn()
    const action = vi.fn()
    const container = mount(view({ disabled: true, selectionMode: 'multiple', defaultSelectedKeys: ['first'], onSelectionChange: selection, onAction: action }))
    const collection = container.querySelector<HTMLElement>('[data-collection]')!
    const nodes = items(container)
    nodes[0]!.click()
    press(nodes[0]!, 'Enter')
    press(nodes[0]!, 'a', { ctrlKey: true })
    expect(collection.getAttribute('aria-disabled')).toBe('true')
    expect([collection, ...nodes].every(node => node.tabIndex === -1)).toBe(true)
    expect(selection).not.toHaveBeenCalled()
    expect(action).not.toHaveBeenCalled()
    root.render(view({ selectionMode: 'multiple', onAction: action }))
    root.flush()
    expect(collection.hasAttribute('aria-disabled')).toBe(false)
    expect(nodes[0]!.tabIndex).toBe(0)
    expect(nodes[0]!.getAttribute(selectedAttribute)).toBe('true')
    press(nodes[0]!, 'Enter')
    expect(action).toHaveBeenCalledExactlyOnceWith('first')
  })

  it('suppresses repeated and composing activation while preserving ordinary Space actions', () => {
    const action = vi.fn()
    const container = mount(view({ onAction: action }))
    const first = items(container)[0]!
    first.focus()
    expect(press(first, 'Enter', { repeat: true }).defaultPrevented).toBe(true)
    expect(press(first, 'Enter', { isComposing: true }).defaultPrevented).toBe(false)
    expect(action).not.toHaveBeenCalled()
    expect(press(first, ' ').defaultPrevented).toBe(true)
    expect(action).toHaveBeenCalledExactlyOnceWith('first')
    expect(first.hasAttribute(selectedAttribute)).toBe(false)
  })
})

it('requests menu closure for selection, Escape and Tab with distinct keyboard behavior', () => {
  const close = vi.fn()
  const action = vi.fn()
  const container = mount(<Menu label="Actions" onClose={close} onAction={action}>
    <MenuItem value="disabled" disabled>Unavailable</MenuItem>
    <MenuItem value="save">Save</MenuItem>
  </Menu>)
  const disabled = container.querySelector<HTMLElement>('[data-key="disabled"]')!
  const save = container.querySelector<HTMLElement>('[data-key="save"]')!
  press(disabled, 'Enter')
  expect(close).not.toHaveBeenCalled()
  expect(press(save, 'Tab').defaultPrevented).toBe(false)
  expect(press(save, 'Escape').defaultPrevented).toBe(true)
  press(save, 'Enter')
  expect(close.mock.calls).toEqual([['tab'], ['escape'], ['select']])
  expect(action).toHaveBeenCalledExactlyOnceWith('save')
})

describe('Remix Dropdown lifecycle', () => {
  it('labels the menu from its trigger and tracks native uncontrolled open and close state', () => {
    const change = vi.fn()
    const container = mount(<Dropdown trigger="Actions" onOpenChange={change}>
      <DropdownItem disabled>Unavailable</DropdownItem><DropdownItem>Save</DropdownItem>
    </Dropdown>)
    const trigger = container.querySelector('button')!
    const menu = container.querySelector<HTMLElement>('[popover]')!
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(trigger.getAttribute('aria-controls')).toBe(menu.id)
    expect(trigger.getAttribute('popovertarget')).toBe(menu.id)
    expect(menu.getAttribute('aria-labelledby')).toBe(trigger.id)
    expect(container.querySelector('[data-disabled="true"]')!.getAttribute('aria-disabled')).toBe('true')
    menu.showPopover()
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(trigger.dataset.open).toBe('true')
    menu.hidePopover()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(trigger.hasAttribute('data-open')).toBe(false)
    expect(change.mock.calls).toEqual([[true], [false]])
  })

  it('uses current controlled state and callbacks after rerenders without replacing its nodes', () => {
    const first = vi.fn()
    const latest = vi.fn()
    const container = mount(<Dropdown trigger="Actions" open={false} onOpenChange={first}><DropdownItem>Save</DropdownItem></Dropdown>)
    const trigger = container.querySelector('button')!
    const menu = container.querySelector<HTMLElement>('[popover]')!
    trigger.click()
    expect(first).toHaveBeenCalledExactlyOnceWith(true)
    expect(menu.matches(':popover-open')).toBe(false)
    root.render(<Dropdown trigger="Current actions" open onOpenChange={latest}><DropdownItem>Updated save</DropdownItem></Dropdown>)
    root.flush()
    first.mockClear()
    latest.mockClear()
    trigger.click()
    expect(first).not.toHaveBeenCalled()
    expect(latest).toHaveBeenCalledExactlyOnceWith(false)
    expect(menu.matches(':popover-open')).toBe(true)
    root.render(<Dropdown trigger="Current actions" open={false} onOpenChange={latest}><DropdownItem>Updated save</DropdownItem></Dropdown>)
    root.flush()
    expect(menu.matches(':popover-open')).toBe(false)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(container.querySelector('button')).toBe(trigger)
    expect(container.querySelector('[popover]')).toBe(menu)
  })

  it('refreshes native toggle callbacks and applies defaultOpen only once', () => {
    const first = vi.fn()
    const latest = vi.fn()
    const container = mount(<Dropdown trigger="Actions" defaultOpen onOpenChange={first}><DropdownItem>Save</DropdownItem></Dropdown>)
    const menu = container.querySelector<HTMLElement>('[popover]')!
    expect(menu.matches(':popover-open')).toBe(true)
    expect(first).toHaveBeenCalledExactlyOnceWith(true)
    root.render(<Dropdown trigger="Actions" defaultOpen onOpenChange={latest}><DropdownItem>Save</DropdownItem></Dropdown>)
    root.flush()
    menu.hidePopover()
    expect(first).toHaveBeenCalledOnce()
    expect(latest).toHaveBeenCalledExactlyOnceWith(false)
    root.render(<Dropdown trigger="Actions" defaultOpen onOpenChange={latest}><DropdownItem>Save</DropdownItem></Dropdown>)
    root.flush()
    expect(menu.matches(':popover-open')).toBe(false)
  })

  it('switches between native and controlled trigger behavior using current props', () => {
    const change = vi.fn()
    const container = mount(<Dropdown trigger="Actions"><DropdownItem>Save</DropdownItem></Dropdown>)
    const trigger = container.querySelector('button')!
    const menu = container.querySelector<HTMLElement>('[popover]')!
    root.render(<Dropdown trigger="Actions" open={false} onOpenChange={change}><DropdownItem>Save</DropdownItem></Dropdown>)
    root.flush()
    expect(trigger.hasAttribute('popovertarget')).toBe(false)
    expect(menu.getAttribute('popover')).toBe('manual')
    trigger.click()
    expect(change).toHaveBeenCalledExactlyOnceWith(true)
    root.render(<Dropdown trigger="Actions" onOpenChange={change}><DropdownItem>Save</DropdownItem></Dropdown>)
    root.flush()
    change.mockClear()
    trigger.click()
    expect(change).not.toHaveBeenCalled()
    expect(trigger.getAttribute('popovertarget')).toBe(menu.id)
    expect(menu.getAttribute('popover')).toBe('auto')
  })

  it('removes native listeners when disposed', () => {
    const change = vi.fn()
    const container = mount(<Dropdown trigger="Actions" open={false} onOpenChange={change}><DropdownItem>Save</DropdownItem></Dropdown>)
    const trigger = container.querySelector('button')!
    const menu = container.querySelector<HTMLElement>('[popover]')!
    root.dispose()
    trigger.click()
    menu.showPopover()
    expect(change).not.toHaveBeenCalled()
  })
})
