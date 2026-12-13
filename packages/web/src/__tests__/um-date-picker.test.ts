import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { UmDatePicker } from '../elements/um-date-picker.js'
import { UmCalendar } from '../elements/um-calendar.js'

beforeAll(() => {
  if (!customElements.get('um-calendar')) customElements.define('um-calendar', UmCalendar)
  if (!customElements.get('um-date-picker')) customElements.define('um-date-picker', UmDatePicker)
  // jsdom does not implement native popover visibility or light dismissal.
  for (const [method, state] of [['showPopover', 'open'], ['hidePopover', 'closed']] as const) {
    Object.defineProperty(HTMLElement.prototype, method, { configurable: true, value: function(this: HTMLElement) {
      // Keep mocked visibility consistent with jsdom 31's focus checks.
      this.style.display = state === 'open' ? 'block' : 'none'
      const event = new Event('toggle')
      Object.defineProperty(event, 'newState', { value: state })
      this.dispatchEvent(event)
    } })
  }
})
afterAll(() => { Reflect.deleteProperty(HTMLElement.prototype, 'showPopover'); Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover') })
afterEach(() => { vi.useRealTimers(); document.body.replaceChildren() })
function mount(attributes: Record<string, string> = {}) {
  const form = document.createElement('form')
  const node = document.createElement('um-date-picker') as UmDatePicker
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value)
  form.append(node)
  document.body.append(form)
  return { node, form, trigger: node.querySelector<HTMLButtonElement>('[aria-label="Open calendar"]')! }
}

it('combines an editable date field and a named calendar popup with native form serialization', () => {
  const { node, form, trigger } = mount({ value: '2026-09-15', label: 'Booking', name: 'date', locale: 'en-US' })
  const change = vi.fn()
  node.addEventListener('um-value-change', change)
  const proxy = node.querySelector('.date-input-proxy')
  trigger.focus()
  trigger.click()
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  const popover = node.querySelector('[popover]')!
  expect(popover.getAttribute('role')).toBe('dialog')
  expect(popover.getAttribute('aria-label')).toBe('Booking calendar')
  expect(trigger.getAttribute('aria-controls')).toBe(popover.id)
  expect((document.activeElement as HTMLElement).dataset.date).toBe('2026-09-15')
  node.querySelector<HTMLButtonElement>('[data-date="2026-09-17"]')!.click()
  expect(new FormData(form).get('date')).toBe('2026-09-17')
  expect(node.querySelector('.date-input-proxy')).toBe(proxy)
  expect(change).toHaveBeenCalledOnce()
  expect(document.activeElement).toBe(trigger)
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
})

it('opens from the keyboard, navigates months, and closes with Escape without changing the date', () => {
  const { node, trigger } = mount({ value: '2024-03-31', locale: 'en-US' })
  const input = node.querySelector<HTMLInputElement>('[data-segment]')!
  input.focus()
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }))
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }))
  expect((document.activeElement as HTMLElement).dataset.date).toBe('2024-02-29')
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  expect(node.value).toBe('2024-03-31')
  expect(document.activeElement).toBe(trigger)
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
})

it('blocks unavailable selection, validates required clearing, and resets to defaults', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const { node, form, trigger } = mount({ 'default-value': '2026-09-15', locale: 'en-US', required: '', clearable: '', 'unavailable-dates': '["2026-09-16"]' })
  trigger.click()
  node.querySelector<HTMLButtonElement>('[data-date="2026-09-16"]')!.click()
  expect(node.value).toBe('2026-09-15')
  node.querySelector<HTMLButtonElement>('[aria-label="Clear date"]')!.click()
  expect(node.value).toBe('')
  expect(node.checkValidity()).toBe(false)
  form.reset()
  vi.runAllTimers()
  expect(node.value).toBe('2026-09-15')
  expect(node.checkValidity()).toBe(true)
})

it('preserves zoned time when the calendar changes the date and respects readonly/disabled changes', () => {
  const { node, form, trigger } = mount({ value: '2026-09-15T15:45[Europe/Kyiv]', name: 'date', locale: 'en-US' })
  trigger.click()
  node.querySelector<HTMLButtonElement>('[data-date="2026-09-17"]')!.click()
  expect(node.value).toBe('2026-09-17T15:45:00+03:00[Europe/Kyiv]')
  node.setAttribute('readonly', '')
  expect(trigger.disabled).toBe(true)
  expect(new FormData(form).get('date')).toBe(node.value)
  node.setAttribute('disabled', '')
  expect(new FormData(form).has('date')).toBe(false)
})

it.each(['variant', 'color', 'size', 'radius'])('updates %s without replacing the field', attribute => {
  const { node } = mount({ value: '2026-09-15', label: 'Date' })
  const segment = node.querySelector<HTMLInputElement>('[data-segment]')!
  segment.focus()
  node.setAttribute(attribute, attribute === 'variant' ? 'bordered' : attribute === 'color' ? 'primary' : 'lg')
  expect(node.querySelector('[data-segment]')).toBe(segment)
  expect(document.activeElement).toBe(segment)
  expect(node.querySelector('.date-picker-wrapper')!.hasAttribute(`data-${attribute}`)).toBe(true)
  node.setAttribute('label-placement', 'inside')
  expect(node.querySelector('.date-picker-field-wrapper label')).toBeTruthy()
})
