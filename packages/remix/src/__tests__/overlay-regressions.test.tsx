import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { Dropdown, DropdownItem } from '../dropdown.js'
import { Popover } from '../popover.js'
import { Tooltip } from '../tooltip.js'

let root: ReturnType<typeof createRoot>
const prototype = HTMLElement.prototype
const originalShow = Object.getOwnPropertyDescriptor(prototype, 'showPopover')
const originalHide = Object.getOwnPropertyDescriptor(prototype, 'hidePopover')
const originalMatches = Object.getOwnPropertyDescriptor(prototype, 'matches')
const nativeMatches = prototype.matches
const opened = new WeakSet<HTMLElement>()
const shown = vi.fn()
const hidden = vi.fn()

function toggle(node: HTMLElement, open: boolean) {
  if (opened.has(node) === open) return
  if (open) opened.add(node)
  else opened.delete(node)
  node.style.display = open ? 'block' : 'none'
  const event = new Event('toggle')
  Object.defineProperty(event, 'newState', { value: open ? 'open' : 'closed' })
  void Promise.resolve().then(() => node.dispatchEvent(event))
}

beforeAll(() => {
  // jsdom has no popover top layer. Only the native show/hide methods and the
  // :popover-open selector are substituted; Remix refs, listeners and ARIA are real.
  Object.defineProperty(prototype, 'showPopover', { configurable: true, value(this: HTMLElement) { shown(this); toggle(this, true) } })
  Object.defineProperty(prototype, 'hidePopover', { configurable: true, value(this: HTMLElement) { hidden(this); toggle(this, false) } })
  Object.defineProperty(prototype, 'matches', { configurable: true, value(this: HTMLElement, selector: string) {
    return selector === ':popover-open' ? opened.has(this) : nativeMatches.call(this, selector)
  } })
})
beforeEach(() => { shown.mockClear(); hidden.mockClear() })
afterEach(() => { root?.dispose(); vi.useRealTimers(); document.body.replaceChildren() })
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

async function flush() { await Promise.resolve(); await Promise.resolve(); await root.flush() }
function key(node: Element, name: string) { node.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true })) }
function pointerdown(node: Element) { node.dispatchEvent(new Event('pointerdown', { bubbles: true })) }

function menu(props: { open?: boolean; onOpenChange?: (open: boolean) => void; defaultOpen?: boolean } = {}) {
  return (
    <Dropdown trigger="Actions" {...props}>
      <DropdownItem>Edit</DropdownItem>
      <DropdownItem disabled>Archive</DropdownItem>
      <DropdownItem danger>Delete</DropdownItem>
    </Dropdown>
  )
}

describe('Dropdown Remix interactions', () => {
  it('closes an uncontrolled menu when an enabled item is chosen but not for a disabled item', async () => {
    const onOpenChange = vi.fn()
    const container = mount(menu({ onOpenChange }))
    const dropdown = container.querySelector<HTMLElement>('.dropdown')!
    dropdown.showPopover()
    await flush()
    const [edit, archive] = container.querySelectorAll<HTMLElement>('.dropdown-item')
    archive!.click()
    await flush()
    expect(dropdown.matches(':popover-open')).toBe(true)
    edit!.click()
    await flush()
    expect(dropdown.matches(':popover-open')).toBe(false)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('requests close for a controlled menu when an item is chosen, Escape is pressed or the pointer goes down outside', async () => {
    const onOpenChange = vi.fn()
    const container = mount(menu({ open: true, onOpenChange }))
    await flush()
    const trigger = container.querySelector<HTMLElement>('.dropdown-trigger')!
    const [edit] = container.querySelectorAll<HTMLElement>('.dropdown-item')
    onOpenChange.mockClear()

    pointerdown(trigger)
    pointerdown(edit!)
    expect(onOpenChange).not.toHaveBeenCalled()

    edit!.click()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    onOpenChange.mockClear()
    key(edit!, 'Escape')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    onOpenChange.mockClear()
    pointerdown(document.body)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('focuses the first enabled item on open and roves focus with arrow, Home and End keys', async () => {
    const container = mount(menu())
    const dropdown = container.querySelector<HTMLElement>('.dropdown')!
    const trigger = container.querySelector<HTMLElement>('.dropdown-trigger')!
    const [edit, , remove] = container.querySelectorAll<HTMLElement>('.dropdown-item')
    dropdown.showPopover()
    await flush()
    expect(document.activeElement).toBe(edit)
    key(edit!, 'ArrowDown')
    expect(document.activeElement).toBe(remove)
    key(remove!, 'ArrowDown')
    expect(document.activeElement).toBe(edit)
    key(edit!, 'ArrowUp')
    expect(document.activeElement).toBe(remove)
    key(remove!, 'Home')
    expect(document.activeElement).toBe(edit)
    key(edit!, 'End')
    expect(document.activeElement).toBe(remove)
    key(remove!, 'Escape')
    await flush()
    expect(dropdown.matches(':popover-open')).toBe(false)
    expect(document.activeElement).toBe(trigger)
  })

  it('reflects defaultOpen in trigger state and hides without notifying on disposal', async () => {
    const onOpenChange = vi.fn()
    const container = mount(menu({ defaultOpen: true, onOpenChange }))
    await flush()
    const dropdown = container.querySelector<HTMLElement>('.dropdown')!
    const trigger = container.querySelector<HTMLElement>('.dropdown-trigger')!
    expect(dropdown.matches(':popover-open')).toBe(true)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    onOpenChange.mockClear()
    root.dispose()
    await Promise.resolve()
    await Promise.resolve()
    expect(dropdown.matches(':popover-open')).toBe(false)
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('stops listening outside after a controlled menu closes', async () => {
    const onOpenChange = vi.fn()
    mount(menu({ open: true, onOpenChange }))
    await flush()
    root.render(menu({ open: false, onOpenChange }))
    await flush()
    onOpenChange.mockClear()
    pointerdown(document.body)
    key(document.body, 'Escape')
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})

describe('Popover Remix controlled dismissal', () => {
  function view(open: boolean, onOpenChange: (open: boolean) => void) {
    return <Popover open={open} onOpenChange={onOpenChange} trigger="Open"><p class="inside">Body</p></Popover>
  }

  it('requests close on Escape and outside pointerdown but not from inside or the trigger', async () => {
    const onOpenChange = vi.fn()
    const container = mount(view(true, onOpenChange))
    await flush()
    onOpenChange.mockClear()
    pointerdown(container.querySelector('.inside')!)
    pointerdown(container.querySelector('.popover-trigger')!)
    expect(onOpenChange).not.toHaveBeenCalled()
    key(container.querySelector('.inside')!, 'Escape')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    onOpenChange.mockClear()
    pointerdown(document.body)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('does not listen for dismissal while the controlled popover is closed', async () => {
    const onOpenChange = vi.fn()
    mount(view(false, onOpenChange))
    await flush()
    onOpenChange.mockClear()
    pointerdown(document.body)
    key(document.body, 'Escape')
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})

describe('Tooltip Remix dismissal', () => {
  it('closes a hover-opened tooltip on Escape even when focus is elsewhere', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
    const container = mount(<Tooltip content="Help"><span>Info</span></Tooltip>)
    const trigger = container.querySelector<HTMLElement>('.tooltip-trigger')!
    const tooltip = container.querySelector<HTMLElement>('.tooltip')!
    trigger.dispatchEvent(new Event('pointerenter'))
    vi.advanceTimersByTime(0)
    expect(tooltip.matches(':popover-open')).toBe(true)
    key(document.body, 'Escape')
    vi.advanceTimersByTime(0)
    expect(tooltip.matches(':popover-open')).toBe(false)
  })
})
