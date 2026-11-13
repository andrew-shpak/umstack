import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { UmPopover } from '../elements/um-popover.js'
import { UmTooltip } from '../elements/um-tooltip.js'
import { UmDropdown, UmDropdownItem } from '../elements/um-dropdown.js'

// jsdom has no popover top layer. Only the native show/hide methods and the
// :popover-open selector are substituted; elements, listeners and ARIA are real.
const prototype = HTMLElement.prototype
const originalShow = Object.getOwnPropertyDescriptor(prototype, 'showPopover')
const originalHide = Object.getOwnPropertyDescriptor(prototype, 'hidePopover')
const originalMatches = Object.getOwnPropertyDescriptor(prototype, 'matches')
const nativeMatches = prototype.matches
const opened = new WeakSet<HTMLElement>()
const shown = vi.fn()
const hidden = vi.fn()

function toggle(node: HTMLElement, open: boolean) {
  // jsdom 31 checks display when focusing; model visibility as well as events.
  node.style.display = open ? 'block' : 'none'
  if (opened.has(node) === open) return
  if (open) opened.add(node)
  else opened.delete(node)
  const event = new Event('toggle')
  Object.defineProperty(event, 'newState', { value: open ? 'open' : 'closed' })
  node.dispatchEvent(event)
}

beforeAll(() => {
  Object.defineProperty(prototype, 'showPopover', { configurable: true, value(this: HTMLElement) { shown(this); toggle(this, true) } })
  Object.defineProperty(prototype, 'hidePopover', { configurable: true, value(this: HTMLElement) { hidden(this); toggle(this, false) } })
  Object.defineProperty(prototype, 'matches', { configurable: true, value(this: HTMLElement, selector: string) {
    return selector === ':popover-open' ? opened.has(this) : nativeMatches.call(this, selector)
  } })
  if (!customElements.get('um-popover')) customElements.define('um-popover', UmPopover)
  if (!customElements.get('um-tooltip')) customElements.define('um-tooltip', UmTooltip)
  if (!customElements.get('um-dropdown')) customElements.define('um-dropdown', UmDropdown)
  if (!customElements.get('um-dropdown-item')) customElements.define('um-dropdown-item', UmDropdownItem)
})
beforeEach(() => { shown.mockClear(); hidden.mockClear() })
afterEach(() => { vi.useRealTimers(); document.body.replaceChildren() })
afterAll(() => {
  for (const [name, descriptor] of [['showPopover', originalShow], ['hidePopover', originalHide], ['matches', originalMatches]] as const) {
    if (descriptor) Object.defineProperty(prototype, name, descriptor)
    else Reflect.deleteProperty(prototype, name)
  }
})

function mount<T extends HTMLElement>(html: string): T {
  const host = document.createElement('div')
  host.innerHTML = html
  document.body.append(host)
  return host.firstElementChild as T
}

const microtask = () => Promise.resolve()

describe('um-popover authored trigger and content', () => {
  it('keeps the first authored element as the trigger and only the rest as popup content', () => {
    const el = mount('<um-popover><button id="open">Open</button><div id="body">Body</div></um-popover>')
    const authoredTrigger = el.querySelector('#open')!
    const popup = el.querySelector('.popover')!
    expect(authoredTrigger.closest('.popover-trigger')).not.toBeNull()
    expect(popup.contains(authoredTrigger)).toBe(false)
    expect(popup.querySelector('#body')!.textContent).toBe('Body')
    expect(el.querySelector('.popover-trigger')!.textContent).toBe('Open')
  })

  it('uses an authored native button as the popover invoker instead of nesting it in another button', () => {
    const el = mount('<um-popover><button id="open">Open</button><p>Body</p></um-popover>')
    const authoredTrigger = el.querySelector<HTMLButtonElement>('#open')!
    const popup = el.querySelector<HTMLElement>('.popover')!
    expect(authoredTrigger.parentElement!.closest('button')).toBeNull()
    expect(authoredTrigger.getAttribute('popovertarget')).toBe(popup.id)
    expect(authoredTrigger.getAttribute('aria-controls')).toBe(popup.id)
    expect(authoredTrigger.getAttribute('aria-haspopup')).toBe('dialog')
    expect(authoredTrigger.getAttribute('aria-expanded')).toBe('false')
  })

  it('reapplies invoker wiring when a custom-element trigger replaces its inner button', async () => {
    const el = mount('<um-popover><span class="custom"><button>Open</button></span><p>Body</p></um-popover>')
    const popup = el.querySelector<HTMLElement>('.popover')!
    const custom = el.querySelector('.custom')!
    const replacement = document.createElement('button')
    replacement.textContent = 'Open'
    custom.replaceChildren(replacement)
    await microtask()
    expect(replacement.getAttribute('popovertarget')).toBe(popup.id)
    expect(replacement.getAttribute('aria-controls')).toBe(popup.id)
  })

  it('wraps a non-interactive authored trigger in a native button invoker', () => {
    const el = mount('<um-popover><span id="label">Info</span><p>Body</p></um-popover>')
    const invoker = el.querySelector<HTMLButtonElement>('button.popover-trigger')!
    const popup = el.querySelector<HTMLElement>('.popover')!
    expect(invoker.querySelector('#label')).not.toBeNull()
    expect(invoker.getAttribute('popovertarget')).toBe(popup.id)
  })

  it('preserves trigger, popup, authored nodes and open state across attribute changes', () => {
    const el = mount('<um-popover><button id="open">Open</button><div id="body">Body</div></um-popover>')
    const authoredTrigger = el.querySelector('#open')!
    const body = el.querySelector('#body')!
    const popup = el.querySelector<HTMLElement>('.popover')!
    popup.showPopover()

    el.setAttribute('placement', 'top')
    el.setAttribute('show-arrow', '')
    el.setAttribute('disable-animation', '')
    el.setAttribute('role', 'menu')

    expect(el.querySelector('.popover')).toBe(popup)
    expect(el.querySelector('#open')).toBe(authoredTrigger)
    expect(popup.contains(body)).toBe(true)
    expect(popup.dataset.placement).toBe('top')
    expect(popup.dataset.disableAnimation).toBeDefined()
    expect(popup.getAttribute('role')).toBe('menu')
    expect(authoredTrigger.getAttribute('aria-haspopup')).toBe('menu')
    expect(popup.querySelectorAll('.popover-arrow')).toHaveLength(1)
    expect(popup.matches(':popover-open')).toBe(true)

    el.removeAttribute('show-arrow')
    expect(popup.querySelector('.popover-arrow')).toBeNull()
    expect(popup.contains(body)).toBe(true)
  })

  it('keeps authored content when moved to another container', () => {
    const el = mount('<um-popover><button id="open">Open</button><div id="body">Body</div></um-popover>')
    const other = document.createElement('section')
    document.body.append(other)
    other.append(el)
    expect(el.querySelector('#open')!.closest('.popover-trigger')).not.toBeNull()
    expect(el.querySelector('.popover #body')).not.toBeNull()
    expect(el.querySelectorAll('.popover')).toHaveLength(1)
  })

  it('does not duplicate the host id on the popup', () => {
    mount('<um-popover id="settings"><button>Open</button><p>Body</p></um-popover>')
    expect(document.querySelectorAll('#settings')).toHaveLength(1)
  })

  it('switches between uncontrolled and controlled modes without rebuilding', () => {
    const onChange = vi.fn()
    const el = mount('<um-popover><button id="open">Open</button><p>Body</p></um-popover>')
    el.addEventListener('um-open-change', (event) => onChange((event as CustomEvent).detail.open))
    const authoredTrigger = el.querySelector<HTMLButtonElement>('#open')!
    const popup = el.querySelector<HTMLElement>('.popover')!

    el.setAttribute('open', '')
    expect(popup.getAttribute('popover')).toBe('manual')
    expect(authoredTrigger.hasAttribute('popovertarget')).toBe(false)
    expect(popup.matches(':popover-open')).toBe(true)
    expect(authoredTrigger.getAttribute('aria-expanded')).toBe('true')
    onChange.mockClear()

    authoredTrigger.click()
    expect(onChange).toHaveBeenLastCalledWith(false)
    expect(el.querySelector('.popover')).toBe(popup)
  })

  it('requests close for a controlled popover on Escape or outside pointerdown only while open', () => {
    const onChange = vi.fn()
    const el = mount('<um-popover open><button id="open">Open</button><p id="inside">Body</p></um-popover>')
    el.addEventListener('um-open-change', (event) => onChange((event as CustomEvent).detail.open))
    onChange.mockClear()
    el.querySelector('#inside')!.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    el.querySelector('#open')!.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(onChange).not.toHaveBeenCalled()
    el.querySelector('#inside')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(onChange).toHaveBeenLastCalledWith(false)
    onChange.mockClear()
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(onChange).toHaveBeenLastCalledWith(false)

    el.removeAttribute('open')
    el.setAttribute('open', '')
    el.toggleAttribute('open', false)
    onChange.mockClear()
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('um-dropdown authored trigger and items', () => {
  it('uses leading text as the trigger label and keeps items in the menu', () => {
    const el = mount(`<um-dropdown>
      Menu
      <um-dropdown-item>New file</um-dropdown-item>
      <um-dropdown-item danger>Delete</um-dropdown-item>
    </um-dropdown>`)
    const trigger = el.querySelector<HTMLButtonElement>('.dropdown-trigger')!
    const menu = el.querySelector<HTMLElement>('.dropdown')!
    expect(trigger.textContent!.trim()).toBe('Menu')
    expect(menu.textContent).not.toContain('Menu')
    expect(menu.querySelectorAll('um-dropdown-item')).toHaveLength(2)
    expect(trigger.getAttribute('popovertarget')).toBe(menu.id)
  })

  it('uses an authored slot="trigger" button as the invoker', () => {
    const el = mount('<um-dropdown><button slot="trigger" id="t">Actions</button><um-dropdown-item>Edit</um-dropdown-item></um-dropdown>')
    const authored = el.querySelector<HTMLButtonElement>('#t')!
    const menu = el.querySelector<HTMLElement>('.dropdown')!
    expect(menu.contains(authored)).toBe(false)
    expect(authored.parentElement!.closest('button')).toBeNull()
    expect(authored.getAttribute('popovertarget')).toBe(menu.id)
    expect(authored.getAttribute('aria-haspopup')).toBe('menu')
    expect(menu.getAttribute('aria-labelledby')).toBe(authored.id)
  })

  it('preserves trigger and items across attribute changes', () => {
    const el = mount('<um-dropdown>Menu<um-dropdown-item>Edit</um-dropdown-item></um-dropdown>')
    const trigger = el.querySelector('.dropdown-trigger')!
    const menu = el.querySelector<HTMLElement>('.dropdown')!
    const item = el.querySelector('um-dropdown-item')!

    el.setAttribute('disable-animation', '')
    el.setAttribute('placement', 'top')

    expect(el.querySelector('.dropdown-trigger')).toBe(trigger)
    expect(el.querySelector('.dropdown')).toBe(menu)
    expect(menu.contains(item)).toBe(true)
    expect(trigger.textContent).toBe('Menu')
    expect(menu.dataset.disableAnimation).toBeDefined()
    expect(menu.dataset.placement).toBe('top')
  })

  it('keeps upgraded item content when the dropdown moves it into the menu', () => {
    const item = document.createElement('um-dropdown-item')
    item.innerHTML = '<b id="label">Edit</b>'
    document.body.append(item)
    const el = document.createElement('um-dropdown')
    el.append('Menu', item)
    document.body.append(el)
    expect(item.querySelectorAll('.dropdown-item')).toHaveLength(1)
    expect(item.querySelector('.dropdown-item #label')!.textContent).toBe('Edit')
    expect(el.querySelector('.dropdown')!.contains(item)).toBe(true)
  })

  it('closes an uncontrolled menu when an enabled item is chosen but not for disabled items', () => {
    const el = mount('<um-dropdown>Menu<um-dropdown-item id="a">Edit</um-dropdown-item><um-dropdown-item id="b" disabled>Nope</um-dropdown-item></um-dropdown>')
    const menu = el.querySelector<HTMLElement>('.dropdown')!
    menu.showPopover()
    el.querySelector<HTMLElement>('#b .dropdown-item')!.click()
    expect(menu.matches(':popover-open')).toBe(true)
    el.querySelector<HTMLElement>('#a .dropdown-item')!.click()
    expect(menu.matches(':popover-open')).toBe(false)
  })

  it('moves focus between enabled items with arrow keys and closes on Escape back to the trigger', () => {
    const el = mount('<um-dropdown>Menu<um-dropdown-item id="a">A</um-dropdown-item><um-dropdown-item id="b" disabled>B</um-dropdown-item><um-dropdown-item id="c">C</um-dropdown-item></um-dropdown>')
    const trigger = el.querySelector<HTMLButtonElement>('.dropdown-trigger')!
    const menu = el.querySelector<HTMLElement>('.dropdown')!
    menu.showPopover()
    const a = el.querySelector<HTMLElement>('#a .dropdown-item')!
    const c = el.querySelector<HTMLElement>('#c .dropdown-item')!
    expect(document.activeElement).toBe(a)
    a.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    expect(document.activeElement).toBe(c)
    c.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    expect(document.activeElement).toBe(a)
    a.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
    expect(document.activeElement).toBe(c)
    c.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(menu.matches(':popover-open')).toBe(false)
    expect(document.activeElement).toBe(trigger)
  })
})

describe('um-tooltip lifecycle', () => {
  it('keeps trigger descendants and focus across attribute changes', () => {
    const el = mount('<um-tooltip content="Help"><button id="b">Action</button></um-tooltip>')
    const button = el.querySelector<HTMLButtonElement>('#b')!
    const trigger = el.querySelector('.tooltip-trigger')!
    const tooltip = el.querySelector<HTMLElement>('.tooltip')!
    button.focus()

    el.setAttribute('color', 'primary')
    el.setAttribute('placement', 'bottom-end')
    el.setAttribute('show-arrow', '')
    el.setAttribute('content', 'Updated')

    expect(el.querySelector('#b')).toBe(button)
    expect(el.querySelector('.tooltip-trigger')).toBe(trigger)
    expect(el.querySelector('.tooltip')).toBe(tooltip)
    expect(document.activeElement).toBe(button)
    expect(tooltip.dataset.color).toBe('primary')
    expect(tooltip.dataset.side).toBe('bottom')
    expect(tooltip.querySelectorAll('.tooltip-arrow')).toHaveLength(1)
    expect(tooltip.querySelector('.tooltip-content')!.textContent).toBe('Updated')
  })

  it('does not open from a pending show timer after becoming disabled', () => {
    vi.useFakeTimers()
    const el = mount('<um-tooltip content="Help" delay="100"><button>Action</button></um-tooltip>')
    const trigger = el.querySelector<HTMLElement>('.tooltip-trigger')!
    const tooltip = el.querySelector<HTMLElement>('.tooltip')!
    trigger.dispatchEvent(new Event('pointerenter'))
    el.setAttribute('is-disabled', '')
    vi.advanceTimersByTime(200)
    expect(shown).not.toHaveBeenCalled()
    expect(tooltip.hasAttribute('data-open')).toBe(false)
  })

  it('closes an open tooltip immediately when disabled and ignores further hover', () => {
    vi.useFakeTimers()
    const el = mount('<um-tooltip content="Help"><button>Action</button></um-tooltip>')
    const trigger = el.querySelector<HTMLElement>('.tooltip-trigger')!
    const tooltip = el.querySelector<HTMLElement>('.tooltip')!
    trigger.dispatchEvent(new Event('pointerenter'))
    vi.advanceTimersByTime(0)
    expect(tooltip.matches(':popover-open')).toBe(true)

    el.setAttribute('is-disabled', '')
    expect(tooltip.matches(':popover-open')).toBe(false)
    expect(tooltip.hasAttribute('data-open')).toBe(false)
    expect(trigger.hasAttribute('aria-describedby')).toBe(false)

    trigger.dispatchEvent(new Event('pointerenter'))
    vi.advanceTimersByTime(100)
    expect(tooltip.matches(':popover-open')).toBe(false)

    el.removeAttribute('is-disabled')
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.id)
    expect(tooltip.getAttribute('role')).toBe('tooltip')
  })

  it('does not open from a pending show timer after the pointer leaves', () => {
    vi.useFakeTimers()
    const el = mount('<um-tooltip content="Help" delay="100"><button>Action</button></um-tooltip>')
    const trigger = el.querySelector<HTMLElement>('.tooltip-trigger')!
    trigger.dispatchEvent(new Event('pointerenter'))
    trigger.dispatchEvent(new Event('pointerleave'))
    vi.advanceTimersByTime(200)
    expect(shown).not.toHaveBeenCalled()
  })

  it('reads the current delay when hovered after the delay attribute changes', () => {
    vi.useFakeTimers()
    const el = mount('<um-tooltip content="Help"><button>Action</button></um-tooltip>')
    el.setAttribute('delay', '300')
    const trigger = el.querySelector<HTMLElement>('.tooltip-trigger')!
    trigger.dispatchEvent(new Event('pointerenter'))
    vi.advanceTimersByTime(299)
    expect(shown).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(shown).toHaveBeenCalledTimes(1)
  })

  it('closes a hover-opened tooltip on Escape even when focus is elsewhere', () => {
    vi.useFakeTimers()
    const el = mount('<um-tooltip content="Help"><span>Info</span></um-tooltip>')
    const tooltip = el.querySelector<HTMLElement>('.tooltip')!
    el.querySelector<HTMLElement>('.tooltip-trigger')!.dispatchEvent(new Event('pointerenter'))
    vi.advanceTimersByTime(0)
    expect(tooltip.matches(':popover-open')).toBe(true)
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    vi.advanceTimersByTime(0)
    expect(tooltip.matches(':popover-open')).toBe(false)
  })

  it('clears pending timers and hides when disconnected', () => {
    vi.useFakeTimers()
    const el = mount('<um-tooltip content="Help" delay="100"><button>Action</button></um-tooltip>')
    el.querySelector<HTMLElement>('.tooltip-trigger')!.dispatchEvent(new Event('pointerenter'))
    el.remove()
    vi.advanceTimersByTime(200)
    expect(shown).not.toHaveBeenCalled()
  })

  it('keeps authored trigger content when reconnected', () => {
    const el = mount('<um-tooltip content="Help"><button id="b">Action</button></um-tooltip>')
    const button = el.querySelector('#b')!
    const other = document.createElement('section')
    document.body.append(other)
    other.append(el)
    expect(el.querySelector('.tooltip-trigger #b')).toBe(button)
    expect(el.querySelectorAll('.tooltip')).toHaveLength(1)
  })
})
