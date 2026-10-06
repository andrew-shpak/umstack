import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { Select } from '../select.js'

let root: ReturnType<typeof createRoot>
const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta', disabled: true },
  { value: 'c', label: 'Gamma' },
]
const openPopovers = new WeakSet<HTMLElement>()
const originalMatches = HTMLElement.prototype.matches
const originalShow = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'showPopover')
const originalHide = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'hidePopover')

beforeAll(() => {
  vi.spyOn(HTMLElement.prototype, 'matches').mockImplementation(function (this: HTMLElement, selector) {
    return selector === ':popover-open' ? openPopovers.has(this) : originalMatches.call(this, selector)
  })
  Object.defineProperty(HTMLElement.prototype, 'showPopover', { configurable: true, value: function (this: HTMLElement) { openPopovers.add(this) } })
  Object.defineProperty(HTMLElement.prototype, 'hidePopover', { configurable: true, value: function (this: HTMLElement) { openPopovers.delete(this) } })
})
afterAll(() => {
  vi.restoreAllMocks()
  if (originalShow) Object.defineProperty(HTMLElement.prototype, 'showPopover', originalShow)
  else Reflect.deleteProperty(HTMLElement.prototype, 'showPopover')
  if (originalHide) Object.defineProperty(HTMLElement.prototype, 'hidePopover', originalHide)
  else Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover')
})
afterEach(() => { root?.dispose(); document.body.replaceChildren() })

function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return { container, trigger: container.querySelector<HTMLElement>('[role="combobox"]')! }
}
function key(trigger: HTMLElement, key: string) {
  trigger.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  root.flush()
}
function choose(container: HTMLElement, value: string) {
  container.querySelector<HTMLElement>(`[role="option"][data-value="${value}"]`)!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
  root.flush()
}
function selected(container: HTMLElement) { return container.querySelector('.select-value')!.textContent }
function active(trigger: HTMLElement) { return document.getElementById(trigger.getAttribute('aria-activedescendant') ?? '') }
async function settle() { await Promise.resolve(); root.flush(); await Promise.resolve() }

describe('Select', () => {
  it('preserves an uncontrolled selection across default and option updates, using the current label', () => {
    const { container, trigger } = mount(<Select options={options} defaultValue="a" />)
    trigger.click(); root.flush()
    choose(container, 'c')
    expect(selected(container)).toBe('Gamma')
    root.render(<Select options={[options[0]!, { value: 'c', label: 'Updated Gamma' }]} defaultValue="a" />)
    root.flush()
    expect(selected(container)).toBe('Updated Gamma')
    root.render(<Select options={options} defaultValue="b" />)
    root.flush()
    expect(selected(container)).toBe('Gamma')
  })

  it('keeps controlled values until the parent accepts changes, with value taking precedence over defaults', () => {
    const change = vi.fn()
    const { container, trigger } = mount(<form><Select options={options} name="choice" value="a" defaultValue="c" onSelectionChange={change} /></form>)
    expect(selected(container)).toBe('Alpha')
    trigger.click(); root.flush()
    choose(container, 'c')
    expect(change).toHaveBeenCalledExactlyOnceWith('c', 'Gamma')
    expect(selected(container)).toBe('Alpha')
    expect(new FormData(container.querySelector('form')!).getAll('choice')).toEqual(['a'])
    root.render(<form><Select options={options} name="choice" value="c" onSelectionChange={change} /></form>)
    root.flush()
    expect(selected(container)).toBe('Gamma')
    expect(container.querySelector('[role="combobox"]')).toBe(trigger)
  })

  it('reads the latest options and callbacks and submits the new selection before its callback', () => {
    const old = vi.fn()
    const snapshots: FormDataEntryValue[][] = []
    const { container, trigger } = mount(<form><Select options={options} name="choice" onSelectionChange={old} /></form>)
    const form = container.querySelector('form')!
    const current = vi.fn(() => snapshots.push(new FormData(form).getAll('choice')))
    root.render(<form><Select options={[{ value: 'd', label: 'Delta' }]} name="choice" onSelectionChange={current} /></form>)
    root.flush()
    key(trigger, 'ArrowDown'); key(trigger, 'Enter')
    expect(current).toHaveBeenCalledExactlyOnceWith('d', 'Delta')
    expect(old).not.toHaveBeenCalled()
    expect(snapshots).toEqual([['d']])
    expect(selected(container)).toBe('Delta')
  })

  it('accepts synchronous controlled parent updates without losing trigger focus', () => {
    const render = (value: string) => <Select options={options} value={value} onSelectionChange={next => root.render(render(next))} />
    const { container, trigger } = mount(render('a'))
    trigger.focus()
    key(trigger, 'ArrowDown'); key(trigger, 'End'); key(trigger, 'Enter')
    expect(selected(container)).toBe('Gamma')
    expect(document.activeElement).toBe(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })

  it('skips disabled options with Arrow, Home, and End navigation and identifies the active descendant', () => {
    const change = vi.fn()
    const choices = [{ value: 'start', label: 'Start', disabled: true }, ...options, { value: 'end', label: 'End', disabled: true }]
    const { container, trigger } = mount(<Select options={choices} onSelectionChange={change} />)
    key(trigger, 'ArrowDown')
    expect(active(trigger)?.dataset.value).toBe('a')
    key(trigger, 'ArrowDown')
    expect(active(trigger)?.dataset.value).toBe('c')
    key(trigger, 'ArrowUp')
    expect(active(trigger)?.dataset.value).toBe('a')
    key(trigger, 'End')
    expect(active(trigger)?.dataset.value).toBe('c')
    key(trigger, 'Home')
    expect(active(trigger)?.dataset.value).toBe('a')
    choose(container, 'b')
    expect(change).not.toHaveBeenCalled()
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(container.querySelector('[data-value="b"]')!.getAttribute('aria-disabled')).toBe('true')
    key(trigger, 'Escape'); key(trigger, 'ArrowUp')
    expect(active(trigger)?.dataset.value).toBe('c')
    key(trigger, ' ')
    expect(change).toHaveBeenCalledExactlyOnceWith('c', 'Gamma')
  })

  it('recovers keyboard navigation after options are replaced while open', () => {
    const { container, trigger } = mount(<Select options={options} />)
    key(trigger, 'ArrowDown'); key(trigger, 'End')
    root.render(<Select options={[{ value: 'd', label: 'Delta' }]} />)
    root.flush()
    expect(active(trigger)?.dataset.value).toBe('d')
    key(trigger, 'Enter')
    expect(selected(container)).toBe('Delta')
  })

  it('omits disabled fields from native submission and prevents all selection events', () => {
    const change = vi.fn()
    const { container, trigger } = mount(<form><Select options={options} name="choice" defaultValue="a" disabled required onSelectionChange={change} setup={{ clearable: true }} /></form>)
    trigger.click(); root.flush()
    key(trigger, 'ArrowDown'); choose(container, 'c')
    expect(change).not.toHaveBeenCalled()
    expect(selected(container)).toBe('Alpha')
    expect(trigger.tabIndex).toBe(-1)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(container.querySelector('.select-clear-btn')).toBeNull()
    const form = container.querySelector('form')!
    expect(new FormData(form).has('choice')).toBe(false)
    expect(form.checkValidity()).toBe(true)
  })

  it('closes an open popover when disabled and uses updated disabled and form props', async () => {
    const change = vi.fn()
    const { container, trigger } = mount(<form><Select options={options} name="choice" defaultValue="a" onSelectionChange={change} /></form>)
    trigger.click(); await settle()
    const listbox = container.querySelector<HTMLElement>('[role="listbox"]')!
    root.render(<form><Select options={options} name="updated" disabled defaultValue="a" onSelectionChange={change} /></form>); root.flush()
    expect(openPopovers.has(listbox)).toBe(false)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    choose(container, 'c')
    expect(change).not.toHaveBeenCalled()
    root.render(<form><Select options={options} name="updated" defaultValue="a" onSelectionChange={change} /></form>); root.flush()
    trigger.click(); root.flush(); choose(container, 'c')
    expect(change).toHaveBeenCalledExactlyOnceWith('c', 'Gamma')
    expect(new FormData(container.querySelector('form')!).getAll('updated')).toEqual(['c'])
    expect(new FormData(container.querySelector('form')!).has('choice')).toBe(false)
  })

  it('handles an empty or fully disabled option list without an invalid active descendant', () => {
    const change = vi.fn()
    const { trigger } = mount(<Select options={[]} onSelectionChange={change} />)
    key(trigger, 'ArrowUp'); key(trigger, 'Home'); key(trigger, 'Enter')
    expect(trigger.hasAttribute('aria-activedescendant')).toBe(false)
    root.render(<Select options={[{ value: 'a', label: 'Alpha', disabled: true }]} onSelectionChange={change} />); root.flush()
    key(trigger, 'ArrowDown'); key(trigger, 'End'); key(trigger, ' ')
    expect(trigger.hasAttribute('aria-activedescendant')).toBe(false)
    expect(change).not.toHaveBeenCalled()
  })

  it('clears a selection without submitting the form and restores trigger focus', () => {
    const values: FormDataEntryValue[][] = []
    const change = vi.fn(() => values.push(new FormData(form).getAll('choice')))
    const { container, trigger } = mount(<form><Select options={options} name="choice" defaultValue="a" placeholder="Choose" setup={{ clearable: true }} onSelectionChange={change} /></form>)
    const form = container.querySelector('form')!
    const submit = vi.fn((event: Event) => event.preventDefault())
    form.addEventListener('submit', submit)
    trigger.focus(); trigger.click(); root.flush()
    container.querySelector<HTMLButtonElement>('.select-clear-btn')!.click(); root.flush()
    expect(change).toHaveBeenCalledExactlyOnceWith('', '')
    expect(values).toEqual([['']])
    expect(selected(container)).toBe('Choose')
    expect(document.activeElement).toBe(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(submit).not.toHaveBeenCalled()
  })

  it('uses native required validation and restores defaults on form reset without emitting a change', async () => {
    const change = vi.fn()
    const { container, trigger } = mount(<form><Select options={options} name="choice" defaultValue="a" required setup={{ clearable: true }} onSelectionChange={change} /></form>)
    const form = container.querySelector('form')!
    container.querySelector<HTMLButtonElement>('.select-clear-btn')!.click(); root.flush()
    expect(form.checkValidity()).toBe(false)
    root.flush()
    expect(trigger.getAttribute('aria-invalid')).toBe('true')
    form.reset(); await settle()
    expect(selected(container)).toBe('Alpha')
    expect(new FormData(form).getAll('choice')).toEqual(['a'])
    expect(form.checkValidity()).toBe(true)
    expect(trigger.hasAttribute('aria-invalid')).toBe(false)
    expect(change).toHaveBeenCalledOnce()
  })

  it('clears native validation when the parent supplies a controlled selection', () => {
    const { container, trigger } = mount(<form><Select options={options} value="" required /></form>)
    expect(container.querySelector('form')!.checkValidity()).toBe(false)
    root.flush()
    expect(trigger.getAttribute('aria-invalid')).toBe('true')
    root.render(<form><Select options={options} value="a" required /></form>); root.flush()
    expect(trigger.hasAttribute('aria-invalid')).toBe(false)
    expect(container.querySelector('form')!.checkValidity()).toBe(true)
  })

  it('respects cancelled resets and keeps controlled values during accepted resets', async () => {
    const { container, trigger } = mount(<form><Select options={options} name="choice" defaultValue="a" /></form>)
    const form = container.querySelector('form')!
    trigger.click(); root.flush(); choose(container, 'c')
    const cancel = (event: Event) => event.preventDefault()
    form.addEventListener('reset', cancel)
    form.reset(); await settle()
    expect(selected(container)).toBe('Gamma')
    form.removeEventListener('reset', cancel)
    root.render(<form><Select options={options} name="choice" value="c" defaultValue="a" /></form>); root.flush()
    form.reset(); await settle()
    expect(new FormData(form).getAll('choice')).toEqual(['c'])
    expect(selected(container)).toBe('Gamma')
  })

  it('shows and dismisses the native popover on Escape and when focus leaves', async () => {
    const { container, trigger } = mount(<Select options={options} />)
    const listbox = container.querySelector<HTMLElement>('[role="listbox"]')!
    trigger.focus(); trigger.click(); await settle()
    expect(openPopovers.has(listbox)).toBe(true)
    key(trigger, 'Escape'); await settle()
    expect(openPopovers.has(listbox)).toBe(false)
    trigger.click(); await settle()
    const outside = document.createElement('button'); document.body.append(outside)
    outside.focus(); await new Promise(resolve => requestAnimationFrame(resolve)); root.flush()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(openPopovers.has(listbox)).toBe(false)
  })

  it('connects accessible names and helpers and exposes UMSystem style states', () => {
    const { container, trigger } = mount(<Select options={options} label="Choice" description="Choose an option" required class="custom" setup={{ variant: 'bordered', color: 'success', size: 'lg', radius: 'sm', labelPlacement: 'inside' }} />)
    const wrapper = container.querySelector<HTMLElement>('.select-wrapper')!
    const label = container.querySelector('label')!
    expect(wrapper.classList.contains('custom')).toBe(true)
    expect(wrapper.dataset).toMatchObject({ variant: 'bordered', color: 'success', size: 'lg', radius: 'sm', labelPlacement: 'inside', required: 'true' })
    expect(trigger.getAttribute('aria-labelledby')).toBe(label.id)
    expect(document.getElementById(trigger.getAttribute('aria-describedby')!)!.textContent).toBe('Choose an option')
    expect(trigger.getAttribute('aria-required')).toBe('true')
    expect(trigger.getAttribute('aria-controls')).toBe(container.querySelector('[role="listbox"]')!.id)
    root.render(<Select options={options} label="Choice" errorMessage="Invalid choice" />); root.flush()
    expect(trigger.getAttribute('aria-invalid')).toBe('true')
    expect(document.getElementById(trigger.getAttribute('aria-describedby')!)!.textContent).toBe('Invalid choice')
  })
})
