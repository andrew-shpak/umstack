import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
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
  const event = new Event('toggle')
  Object.defineProperty(event, 'newState', { value: open ? 'open' : 'closed' })
  void Promise.resolve().then(() => node.dispatchEvent(event))
}

beforeAll(() => {
  // jsdom has no popover top layer. This exercises actual Remix refs and events,
  // with only the native show/hide methods and open-state selector substituted.
  Object.defineProperty(prototype, 'showPopover', { configurable: true, value(this: HTMLElement) { shown(this); toggle(this, true) } })
  Object.defineProperty(prototype, 'hidePopover', { configurable: true, value(this: HTMLElement) { hidden(this); toggle(this, false) } })
  Object.defineProperty(prototype, 'matches', { configurable: true, value(this: HTMLElement, selector: string) {
    return selector === ':popover-open' ? opened.has(this) : nativeMatches.call(this, selector)
  } })
})
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
  shown.mockClear()
  hidden.mockClear()
})
afterEach(() => { root?.dispose(); vi.clearAllTimers(); vi.useRealTimers(); document.body.replaceChildren() })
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

async function flush() { await Promise.resolve(); await root.flush() }
function pointer(node: HTMLElement, type: 'pointerenter' | 'pointerleave') { node.dispatchEvent(new Event(type)) }

describe('Tooltip Remix lifecycle', () => {
  function view(disabled = false) {
    return <Tooltip setup={{ delay: 100, closeDelay: 200, placement: 'bottom-start', color: 'primary', showArrow: true }} content="Helpful information" isDisabled={disabled}>
      <button>First action</button><button>Second action</button>
    </Tooltip>
  }

  it('applies shared styling, animation options, accessible associations and stable content', async () => {
    const container = mount(<Tooltip setup={{ placement: 'left', showArrow: true, disableAnimation: true }} content="Helpful information" class="custom-tooltip"><button>Action</button></Tooltip>)
    const trigger = container.querySelector<HTMLElement>('.tooltip-trigger')!
    const tooltip = container.querySelector<HTMLElement>('.tooltip')!
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.id)
    expect(tooltip.getAttribute('role')).toBe('tooltip')
    expect(tooltip.classList.contains('custom-tooltip')).toBe(true)
    expect(tooltip.dataset.side).toBe('left')
    expect(tooltip.hasAttribute('data-disable-animation')).toBe(true)
    expect(tooltip.querySelector('.tooltip-arrow')!.getAttribute('aria-hidden')).toBe('true')
    const button = trigger.querySelector('button')!
    root.render(<Tooltip content="Updated information"><button>Action</button></Tooltip>)
    await flush()
    expect(trigger.querySelector('button')).toBe(button)
    expect(tooltip.textContent).toBe('Updated information')
  })

  it('cancels delayed showing on leave and cancels delayed closing on re-entry', async () => {
    const container = mount(view())
    const trigger = container.querySelector<HTMLElement>('.tooltip-trigger')!
    const tooltip = container.querySelector<HTMLElement>('.tooltip')!
    pointer(trigger, 'pointerenter')
    vi.advanceTimersByTime(99)
    expect(tooltip.matches(':popover-open')).toBe(false)
    pointer(trigger, 'pointerleave')
    vi.advanceTimersByTime(500)
    expect(shown).not.toHaveBeenCalled()
    pointer(trigger, 'pointerenter')
    vi.advanceTimersByTime(100)
    expect(tooltip.matches(':popover-open')).toBe(true)
    expect(trigger.hasAttribute('data-open')).toBe(true)
    expect(tooltip.hasAttribute('data-open')).toBe(true)
    pointer(trigger, 'pointerleave')
    vi.advanceTimersByTime(199)
    pointer(trigger, 'pointerenter')
    vi.advanceTimersByTime(500)
    expect(tooltip.matches(':popover-open')).toBe(true)
    expect(hidden).not.toHaveBeenCalled()
    pointer(trigger, 'pointerleave')
    vi.advanceTimersByTime(200)
    await flush()
    expect(tooltip.matches(':popover-open')).toBe(false)
    expect(trigger.hasAttribute('data-open')).toBe(false)
    expect(tooltip.hasAttribute('data-open')).toBe(false)
  })

  it('cancels a pending show when disabled and re-enables interaction with current props', async () => {
    const container = mount(view())
    const trigger = container.querySelector<HTMLElement>('.tooltip-trigger')!
    const tooltip = container.querySelector<HTMLElement>('.tooltip')!
    pointer(trigger, 'pointerenter')
    root.render(view(true))
    await flush()
    vi.advanceTimersByTime(1000)
    expect(shown).not.toHaveBeenCalled()
    expect(trigger.hasAttribute('aria-describedby')).toBe(false)
    expect(tooltip.hasAttribute('role')).toBe(false)
    expect(tooltip.getAttribute('aria-hidden')).toBe('true')
    pointer(trigger, 'pointerenter')
    vi.advanceTimersByTime(1000)
    expect(shown).not.toHaveBeenCalled()
    root.render(view())
    await flush()
    pointer(trigger, 'pointerenter')
    vi.advanceTimersByTime(100)
    expect(tooltip.matches(':popover-open')).toBe(true)
  })

  it('immediately closes an open tooltip when disabled', async () => {
    const container = mount(view())
    const trigger = container.querySelector<HTMLElement>('.tooltip-trigger')!
    const tooltip = container.querySelector<HTMLElement>('.tooltip')!
    pointer(trigger, 'pointerenter')
    vi.advanceTimersByTime(100)
    root.render(view(true))
    await flush()
    expect(tooltip.matches(':popover-open')).toBe(false)
    expect(trigger.hasAttribute('data-open')).toBe(false)
    expect(tooltip.hasAttribute('data-open')).toBe(false)
    // Remix schedules a zero-delay counter reset after a render.
    vi.advanceTimersByTime(0)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('keeps a tooltip open while focus moves within its trigger and when the pointer leaves a focused trigger', () => {
    const container = mount(view())
    const trigger = container.querySelector<HTMLElement>('.tooltip-trigger')!
    const tooltip = container.querySelector<HTMLElement>('.tooltip')!
    const [first, second] = container.querySelectorAll('button')
    first!.focus()
    vi.advanceTimersByTime(100)
    second!.focus()
    vi.advanceTimersByTime(1000)
    expect(tooltip.matches(':popover-open')).toBe(true)
    pointer(trigger, 'pointerleave')
    vi.advanceTimersByTime(1000)
    expect(tooltip.matches(':popover-open')).toBe(true)
    second!.blur()
    vi.advanceTimersByTime(1000)
    expect(tooltip.matches(':popover-open')).toBe(false)
  })

  it('keeps a hovered tooltip open after blur and closes with Escape without waiting for closeDelay', () => {
    const container = mount(view())
    const trigger = container.querySelector<HTMLElement>('.tooltip-trigger')!
    const tooltip = container.querySelector<HTMLElement>('.tooltip')!
    const button = trigger.querySelector('button')!
    pointer(trigger, 'pointerenter')
    button.focus()
    vi.advanceTimersByTime(100)
    button.blur()
    vi.advanceTimersByTime(1000)
    expect(tooltip.matches(':popover-open')).toBe(true)
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    vi.advanceTimersByTime(0)
    expect(tooltip.matches(':popover-open')).toBe(false)
  })

  it('clears timers and focus frames and hides the native tooltip on disposal', () => {
    const container = mount(view())
    const trigger = container.querySelector<HTMLElement>('.tooltip-trigger')!
    const tooltip = container.querySelector<HTMLElement>('.tooltip')!
    const button = trigger.querySelector('button')!
    const raf = vi.spyOn(globalThis, 'requestAnimationFrame')
    const cancelRaf = vi.spyOn(globalThis, 'cancelAnimationFrame')
    try {
      button.focus()
      vi.advanceTimersByTime(100)
      button.blur()
      const focusFrame = raf.mock.results.at(-1)?.value
      expect(focusFrame).toBeDefined()
      root.dispose()
      expect(tooltip.matches(':popover-open')).toBe(false)
      expect(cancelRaf).toHaveBeenCalledWith(focusFrame)
      // Drain Remix's 0ms reset timer and jsdom 31.1+'s ~16.67ms RenderingScheduler focus-fixup
      // frame; any uncancelled Tooltip closeDelay (1000ms) timer would still remain pending.
      vi.advanceTimersByTime(20)
      expect(vi.getTimerCount()).toBe(0)
      vi.runAllTimers()
      pointer(trigger, 'pointerenter')
      vi.runAllTimers()
      expect(shown).toHaveBeenCalledOnce()
      expect(hidden).toHaveBeenCalledOnce()
      expect(vi.getTimerCount()).toBe(0)
    } finally {
      raf.mockRestore()
      cancelRaf.mockRestore()
    }
  })

  it.each(['show', 'close'] as const)('cancels a pending %s timer on disposal', (pending) => {
    const container = mount(view())
    const trigger = container.querySelector<HTMLElement>('.tooltip-trigger')!
    pointer(trigger, 'pointerenter')
    if (pending === 'close') {
      vi.advanceTimersByTime(100)
      pointer(trigger, 'pointerleave')
    }
    root.dispose()
    vi.advanceTimersByTime(0)
    expect(vi.getTimerCount()).toBe(0)
    vi.runAllTimers()
    expect(shown).toHaveBeenCalledTimes(pending === 'show' ? 0 : 1)
    expect(hidden).toHaveBeenCalledTimes(pending === 'show' ? 0 : 1)
  })
})

describe('Popover Remix lifecycle', () => {
  it('uses the current controlled open value and callback without replacing the native elements', async () => {
    const first = vi.fn()
    const latest = vi.fn()
    const container = mount(<Popover open={false} onOpenChange={first} trigger="Open"><input aria-label="Notes" /></Popover>)
    const button = container.querySelector<HTMLButtonElement>('.popover-trigger')!
    const popover = container.querySelector<HTMLElement>('.popover')!
    const input = container.querySelector('input')!
    button.click()
    expect(first).toHaveBeenCalledExactlyOnceWith(true)
    root.render(<Popover open onOpenChange={latest} trigger="Close"><input aria-label="Notes" /></Popover>)
    await flush()
    expect(popover.matches(':popover-open')).toBe(true)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.hasAttribute('data-open')).toBe(true)
    input.value = 'Preserve edits'
    latest.mockClear()
    button.click()
    expect(latest).toHaveBeenCalledExactlyOnceWith(false)
    expect(first).toHaveBeenCalledOnce()
    expect(container.querySelector('.popover-trigger')).toBe(button)
    expect(container.querySelector('input')).toBe(input)
    expect(input.value).toBe('Preserve edits')
    root.render(<Popover open={false} onOpenChange={latest} trigger="Open"><input aria-label="Notes" /></Popover>)
    await flush()
    expect(popover.matches(':popover-open')).toBe(false)
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(button.hasAttribute('data-open')).toBe(false)
  })

  it('uses the current callback for native toggles and keeps uncontrolled defaultOpen as initial state', async () => {
    const first = vi.fn()
    const latest = vi.fn()
    const container = mount(<Popover defaultOpen onOpenChange={first} trigger="Toggle">Content</Popover>)
    await flush()
    const popover = container.querySelector<HTMLElement>('.popover')!
    const button = container.querySelector('.popover-trigger')!
    root.render(<Popover defaultOpen={false} onOpenChange={latest} trigger="Toggle">Updated content</Popover>)
    await flush()
    expect(popover.matches(':popover-open')).toBe(true)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    first.mockClear()
    popover.hidePopover()
    await flush()
    expect(latest).toHaveBeenCalledExactlyOnceWith(false)
    expect(first).not.toHaveBeenCalled()
    expect(button.getAttribute('aria-expanded')).toBe('false')
    root.render(<Popover defaultOpen onOpenChange={latest} trigger="Toggle">Content</Popover>)
    await flush()
    expect(popover.matches(':popover-open')).toBe(false)
  })

  it('initializes a later trigger from the current native open state and keeps IDs and styling associated', async () => {
    const container = mount(<Popover defaultOpen id="details" setup={{ showArrow: true, placement: 'right', disableAnimation: true }}>Content</Popover>)
    await flush()
    const popover = container.querySelector<HTMLElement>('.popover')!
    root.render(<Popover id="updated-details" class="custom-popover" trigger="Details">Content</Popover>)
    await flush()
    const button = container.querySelector<HTMLButtonElement>('.popover-trigger')!
    expect(button.type).toBe('button')
    expect(button.getAttribute('aria-controls')).toBe('updated-details')
    expect(button.getAttribute('popovertarget')).toBe('updated-details')
    expect(button.getAttribute('aria-haspopup')).toBe('dialog')
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.hasAttribute('data-open')).toBe(true)
    expect(popover.id).toBe('updated-details')
    expect(popover.classList.contains('custom-popover')).toBe(true)
    expect(popover.dataset.placement).toBe('right')
    expect(popover.hasAttribute('data-disable-animation')).toBe(true)
    expect(popover.querySelector('.popover-arrow')!.getAttribute('aria-hidden')).toBe('true')
  })

  it('does not reopen an initially closed uncontrolled popover when defaultOpen changes', async () => {
    const container = mount(<Popover defaultOpen={false} trigger="Toggle">Content</Popover>)
    root.render(<Popover defaultOpen trigger="Toggle">Content</Popover>)
    await flush()
    expect(container.querySelector('.popover')!.matches(':popover-open')).toBe(false)
    expect(shown).not.toHaveBeenCalled()
  })

  it('changes between uncontrolled and controlled trigger behavior using current props', async () => {
    const changed = vi.fn()
    const container = mount(<Popover trigger="Toggle">Content</Popover>)
    const button = container.querySelector<HTMLButtonElement>('.popover-trigger')!
    expect(button.getAttribute('aria-expanded')).toBe('false')
    root.render(<Popover open={false} onOpenChange={changed} trigger="Toggle">Content</Popover>)
    await flush()
    button.click()
    expect(changed).toHaveBeenCalledExactlyOnceWith(true)
    changed.mockClear()
    root.render(<Popover onOpenChange={changed} trigger="Toggle">Content</Popover>)
    await flush()
    button.click()
    expect(changed).not.toHaveBeenCalled()
    expect(button.hasAttribute('popovertarget')).toBe(true)
  })

  it('hides on disposal and removes native listeners without notifying callbacks', async () => {
    const changed = vi.fn()
    const container = mount(<Popover open onOpenChange={changed} trigger="Toggle">Content</Popover>)
    await flush()
    const popover = container.querySelector<HTMLElement>('.popover')!
    const button = container.querySelector<HTMLButtonElement>('.popover-trigger')!
    changed.mockClear()
    root.dispose()
    expect(popover.matches(':popover-open')).toBe(false)
    expect(button.hasAttribute('data-open')).toBe(false)
    button.click()
    const event = new Event('toggle')
    Object.defineProperty(event, 'newState', { value: 'open' })
    popover.dispatchEvent(event)
    await Promise.resolve()
    expect(changed).not.toHaveBeenCalled()
  })
})
