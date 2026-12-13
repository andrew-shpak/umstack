import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { Calendar } from '../calendar.js'
import { DateInput } from '../date-input.js'
import { DatePicker } from '../date-picker.js'

let root: ReturnType<typeof createRoot>
beforeAll(() => {
  // jsdom lacks top-layer APIs. Actual visibility and dismissal are tested in Chromium.
  for (const [method, state] of [['showPopover', 'open'], ['hidePopover', 'closed']] as const) {
    Object.defineProperty(HTMLElement.prototype, method, { configurable: true, value: function(this: HTMLElement) {
      this.style.display = state === 'open' ? 'block' : 'none'
      const event = new Event('toggle')
      Object.defineProperty(event, 'newState', { value: state })
      this.dispatchEvent(event)
    } })
  }
})
afterAll(() => { Reflect.deleteProperty(HTMLElement.prototype, 'showPopover'); Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover') })
afterEach(() => { root?.dispose(); vi.useRealTimers(); document.body.replaceChildren() })
function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}
function key(node: HTMLElement, key: string, extra: KeyboardEventInit = {}) {
  node.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...extra }))
  root.flush()
}
function segment(container: HTMLElement, type: string) { return container.querySelector<HTMLInputElement>(`[data-segment="${type}"]`)! }
function input(container: HTMLElement, type: string, text: string) {
  const field = segment(container, type)
  field.focus()
  field.value = text
  field.dispatchEvent(new Event('input', { bubbles: true }))
  root.flush()
}

it('navigates calendar leap days with one tab stop and selects with the current callback', () => {
  const old = vi.fn(), change = vi.fn()
  const container = mount(<Calendar locale="en-US" defaultValue="2024-03-31" onValueChange={old} />)
  root.render(<Calendar locale="en-US" defaultValue="2024-03-31" onValueChange={change} />)
  root.flush()
  const current = container.querySelector<HTMLButtonElement>('[data-date][tabindex="0"]')!
  current.focus()
  key(current, 'PageUp')
  expect((document.activeElement as HTMLElement).dataset.date).toBe('2024-02-29')
  expect(container.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1)
  ;(document.activeElement as HTMLButtonElement).click()
  root.flush()
  expect(change).toHaveBeenCalledExactlyOnceWith('2024-02-29')
  expect(old).not.toHaveBeenCalled()
  expect(container.querySelector('[aria-selected="true"] [data-date]')!.getAttribute('data-date')).toBe('2024-02-29')
})

it('keeps controlled calendar selection while blocking unavailable and out-of-range days', () => {
  const change = vi.fn()
  const container = mount(<Calendar locale="en-US" value="2026-09-15" min="2026-09-10" max="2026-09-20" unavailableDates={['2026-09-16']} onValueChange={change} />)
  container.querySelector<HTMLButtonElement>('[data-date="2026-09-16"]')!.click()
  expect(change).not.toHaveBeenCalled()
  expect(container.querySelector<HTMLButtonElement>('[data-date="2026-09-09"]')!.disabled).toBe(true)
  container.querySelector<HTMLButtonElement>('[data-date="2026-09-17"]')!.click()
  root.flush()
  expect(change).toHaveBeenCalledWith('2026-09-17')
  expect(container.querySelector('[aria-selected="true"] [data-date]')!.getAttribute('data-date')).toBe('2026-09-15')
})

it('enters complete dates, validates incomplete drafts, and serializes a single native form value', () => {
  const change = vi.fn()
  const container = mount(<form><DateInput label="Birthday" locale="en-US" name="date" placeholderValue="2024-01-01" required onValueChange={change} /></form>)
  const form = container.querySelector('form')!
  expect(form.checkValidity()).toBe(false)
  root.flush()
  input(container, 'month', '02')
  expect(document.activeElement).toBe(segment(container, 'day'))
  input(container, 'day', '29')
  expect(new FormData(form).get('date')).toBe('')
  input(container, 'year', '2024')
  expect(new FormData(form).getAll('date')).toEqual(['2024-02-29'])
  expect(form.checkValidity()).toBe(true)
  expect(change).toHaveBeenCalledExactlyOnceWith('2024-02-29')
  expect(container.querySelector('label')!.htmlFor).toBe(segment(container, 'month').id)
})

it('preserves controlled drafts and native nodes through rerenders and restores a rejected value', () => {
  const change = vi.fn()
  const container = mount(<DateInput locale="en-US" value="2026-09-15" onValueChange={change} />)
  const day = segment(container, 'day')
  const proxy = container.querySelector('.date-input-proxy')
  input(container, 'day', '')
  root.render(<DateInput locale="en-US" value="2026-09-15" description="Updated helper" onValueChange={change} />)
  root.flush()
  expect(segment(container, 'day')).toBe(day)
  expect(day.value).toBe('')
  expect(document.activeElement).toBe(day)
  input(container, 'day', '17')
  day.blur()
  root.flush()
  expect(change).toHaveBeenCalledWith('2026-09-17')
  expect(day.value).toBe('15')
  expect(container.querySelector('.date-input-proxy')).toBe(proxy)
})

it('resets uncontrolled dates without notifications and leaves readonly dates serializable', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const change = vi.fn()
  const container = mount(<form><DateInput locale="en-US" name="date" defaultValue="2026-09-15" onValueChange={change} /></form>)
  input(container, 'day', '17')
  const form = container.querySelector('form')!
  form.reset()
  vi.runAllTimers()
  root.flush()
  expect(new FormData(form).get('date')).toBe('2026-09-15')
  expect(change).toHaveBeenCalledOnce()
  root.render(<form><DateInput locale="en-US" name="date" value="2026-09-15" readOnly /></form>)
  root.flush()
  key(segment(container, 'day'), 'ArrowUp')
  expect(new FormData(form).get('date')).toBe('2026-09-15')
  root.render(<form><DateInput name="date" value="2026-09-15" disabled /></form>)
  root.flush()
  expect(new FormData(form).has('date')).toBe(false)
})

it('composes DatePicker selection with zoned time, form reset, and focus return', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const change = vi.fn()
  const container = mount(<form><DatePicker locale="en-US" name="date" label="Meeting" defaultValue="2026-09-15T15:45[Europe/Kyiv]" onValueChange={change} /></form>)
  const trigger = container.querySelector<HTMLButtonElement>('[aria-label="Open calendar"]')!
  trigger.click()
  root.flush()
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect((document.activeElement as HTMLElement).dataset.date).toBe('2026-09-15')
  container.querySelector<HTMLButtonElement>('[data-date="2026-09-17"]')!.click()
  root.flush()
  const form = container.querySelector('form')!
  expect(new FormData(form).get('date')).toBe('2026-09-17T15:45:00+03:00[Europe/Kyiv]')
  expect(change).toHaveBeenCalledExactlyOnceWith('2026-09-17T15:45:00+03:00[Europe/Kyiv]')
  expect(document.activeElement).toBe(trigger)
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
  form.reset()
  vi.runAllTimers()
  root.flush()
  expect(new FormData(form).get('date')).toBe('2026-09-15T15:45:00+03:00[Europe/Kyiv]')
  expect(change).toHaveBeenCalledOnce()
})

it('opens DatePicker from a segment and closes with Escape without committing navigation', () => {
  const change = vi.fn()
  const container = mount(<DatePicker locale="en-US" value="2024-03-31" onValueChange={change} />)
  const day = segment(container, 'day')
  day.focus()
  key(day, 'ArrowDown', { altKey: true })
  key(document.activeElement as HTMLElement, 'PageUp')
  expect((document.activeElement as HTMLElement).dataset.date).toBe('2024-02-29')
  key(document.activeElement as HTMLElement, 'Escape')
  expect(document.activeElement?.getAttribute('aria-label')).toBe('Open calendar')
  expect(change).not.toHaveBeenCalled()
})
