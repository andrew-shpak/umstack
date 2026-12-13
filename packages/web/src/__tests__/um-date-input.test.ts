import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import { UmDateInput } from '../elements/um-date-input.js'

beforeAll(() => { if (!customElements.get('um-date-input')) customElements.define('um-date-input', UmDateInput) })
afterEach(() => { vi.useRealTimers(); document.body.replaceChildren() })
function mount(attributes: Record<string, string> = {}) {
  const form = document.createElement('form')
  const node = document.createElement('um-date-input') as UmDateInput
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value)
  form.append(node)
  document.body.append(form)
  return { node, form }
}
function segment(node: HTMLElement, type: string) { return node.querySelector<HTMLInputElement>(`[data-segment="${type}"]`)! }
function input(node: HTMLElement, type: string, value: string) {
  const field = segment(node, type)
  field.focus()
  field.value = value
  field.dispatchEvent(new Event('input', { bubbles: true }))
}

it('accepts segmented input, advances focus, and submits a single ISO form value', () => {
  const { node, form } = mount({ label: 'Birthday', locale: 'en-US', name: 'birthday', required: '', 'placeholder-value': '2024-01-01' })
  const change = vi.fn()
  node.addEventListener('um-value-change', change)
  expect(node.checkValidity()).toBe(false)
  input(node, 'month', '02')
  expect(document.activeElement).toBe(segment(node, 'day'))
  input(node, 'day', '29')
  input(node, 'year', '2024')
  expect(node.value).toBe('2024-02-29')
  expect(node.checkValidity()).toBe(true)
  expect(new FormData(form).getAll('birthday')).toEqual(['2024-02-29'])
  expect(change).toHaveBeenCalledOnce()
  expect(node.querySelector('label')!.htmlFor).toBe(segment(node, 'month').id)
})

it('preserves the native proxy and focused draft through updates and reconnects', () => {
  const { node, form } = mount({ value: '2026-09-15', name: 'date', locale: 'en-US' })
  const proxy = node.querySelector('.date-input-proxy')
  const day = segment(node, 'day')
  input(node, 'day', '')
  node.setAttribute('description', 'Updated description')
  expect(document.activeElement).toBe(day)
  expect(day.value).toBe('')
  expect(node.value).toBe('')
  expect(new FormData(form).get('date')).toBe('')
  node.value = '2026-09-15'
  expect(node.value).toBe('2026-09-15')
  node.remove()
  form.append(node)
  expect(node.querySelector('.date-input-proxy')).toBe(proxy)
  expect(segment(node, 'day')).toBe(day)
  expect(new FormData(form).get('date')).toBe('2026-09-15')
})

it('enforces date validation, restores reset defaults, and respects canceled resets', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const { node, form } = mount({ 'default-value': '2026-09-15', locale: 'en-US', min: '2026-09-10', max: '2026-09-20', 'unavailable-dates': '["2026-09-16"]' })
  input(node, 'day', '16')
  expect(node.checkValidity()).toBe(false)
  expect(node.querySelector('.date-picker-error')!.textContent).toContain('unavailable')
  const cancel = (event: Event) => event.preventDefault()
  form.addEventListener('reset', cancel)
  form.reset()
  vi.runAllTimers()
  expect(node.value).toBe('2026-09-16')
  form.removeEventListener('reset', cancel)
  form.reset()
  vi.runAllTimers()
  expect(node.value).toBe('2026-09-15')
  expect(node.checkValidity()).toBe(true)
  expect(segment(node, 'day').getAttribute('aria-invalid')).toBe('false')
})

it('keeps readonly values serializable and omits disabled dates from FormData', () => {
  const { node, form } = mount({ value: '2026-09-15', locale: 'en-US', name: 'date', readonly: '', clearable: '' })
  segment(node, 'day').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }))
  expect(node.value).toBe('2026-09-15')
  expect(new FormData(form).get('date')).toBe('2026-09-15')
  expect(node.querySelector<HTMLButtonElement>('[aria-label="Clear date"]')!.disabled).toBe(true)
  node.setAttribute('disabled', '')
  expect(new FormData(form).has('date')).toBe(false)
  expect(node.checkValidity()).toBe(true)
})

it('updates localized order and shows time segments while keeping canonical zoned values', () => {
  const { node, form } = mount({ value: '2026-09-15T15:45[Europe/Kyiv]', locale: 'en-US', 'hour-cycle': '12', name: 'meeting' })
  expect(segment(node, 'hour').value).toBe('03')
  expect(segment(node, 'dayPeriod').value).toBe('PM')
  expect(new FormData(form).get('meeting')).toBe('2026-09-15T15:45:00+03:00[Europe/Kyiv]')
  node.setAttribute('locale', 'uk-UA')
  expect([...node.querySelectorAll<HTMLInputElement>('[data-segment]')].slice(0, 3).map(node => node.dataset.segment)).toEqual(['day', 'month', 'year'])
})
