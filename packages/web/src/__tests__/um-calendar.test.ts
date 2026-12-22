import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import { UmCalendar } from '../elements/um-calendar.js'

beforeAll(() => { if (!customElements.get('um-calendar')) customElements.define('um-calendar', UmCalendar) })
afterEach(() => document.body.replaceChildren())
function mount(attributes: Record<string, string> = {}) {
  const node = document.createElement('um-calendar') as UmCalendar
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value)
  document.body.append(node)
  return node
}
function day(node: HTMLElement, value: string) { return node.querySelector<HTMLButtonElement>(`[data-date="${value}"]:not([data-outside])`)! }

it('renders a named date grid and changes selection with keyboard and pointer activation', () => {
  const node = mount({ label: 'Dates', locale: 'en-US', 'default-value': '2024-03-31' })
  const change = vi.fn()
  node.addEventListener('um-value-change', change)
  expect(node.querySelector('[role="group"]')!.getAttribute('aria-label')).toBe('Dates')
  expect(node.querySelector('[role="grid"]')!.getAttribute('aria-label')).toBe('March 2024')
  node.focusDate()
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }))
  expect((document.activeElement as HTMLElement).dataset.date).toBe('2024-02-29')
  expect(node.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1)
  day(node, '2024-02-28').focus()
  day(node, '2024-02-28').click()
  expect(node.value).toBe('2024-02-28')
  expect(change).toHaveBeenCalledOnce()
  expect(day(node, '2024-02-28').parentElement!.getAttribute('aria-selected')).toBe('true')
})

it('prevents unavailable, out-of-range, disabled and readonly selection', () => {
  const node = mount({ 'default-value': '2026-09-15', locale: 'en-US', min: '2026-09-10', max: '2026-09-20', 'unavailable-dates': '["2026-09-16"]' })
  expect(day(node, '2026-09-09').disabled).toBe(true)
  expect(node.querySelector<HTMLButtonElement>('[aria-label="Previous month"]')!.disabled).toBe(true)
  expect(day(node, '2026-09-16').getAttribute('aria-disabled')).toBe('true')
  day(node, '2026-09-16').click()
  expect(node.value).toBe('2026-09-15')
  node.setAttribute('readonly', '')
  day(node, '2026-09-17').click()
  expect(node.value).toBe('2026-09-15')
  node.removeAttribute('readonly')
  node.isDateUnavailable = value => value.endsWith('-17')
  day(node, '2026-09-17').click()
  expect(node.value).toBe('2026-09-15')
  node.setAttribute('disabled', '')
  expect(node.querySelectorAll('[data-date]:not(:disabled)')).toHaveLength(0)
})

it('preserves selection on reconnect, supports value assignment and locale/picker changes', () => {
  const node = mount({ value: '2026-09-15', locale: 'en-US', 'show-month-and-year-pickers': '' })
  day(node, '2026-09-17').click()
  node.value = '2026-09-15'
  expect(node.value).toBe('2026-09-15')
  node.remove()
  document.body.append(node)
  expect(node.querySelectorAll('.calendar')).toHaveLength(1)
  expect(node.value).toBe('2026-09-15')
  node.setAttribute('locale', 'th-TH-u-ca-buddhist')
  expect(node.querySelector<HTMLInputElement>('[aria-label="Year"]')!.value).toBe('2569')
  node.setAttribute('visible-months', '2')
  expect(node.querySelectorAll('[role="grid"]')).toHaveLength(2)
  expect(node.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1)
})

it('describes the group with the description, then with the error', () => {
  const node = mount({ locale: 'en-US', description: 'Weekdays only' })
  const root = node.querySelector('[role="group"]')!
  const described = () => document.getElementById(root.getAttribute('aria-describedby')!)?.textContent
  expect(described()).toBe('Weekdays only')
  node.setAttribute('error-message', 'Choose a date')
  expect(described()).toBe('Choose a date')
  node.removeAttribute('error-message')
  node.removeAttribute('description')
  expect(root.hasAttribute('aria-describedby')).toBe(false)
})
