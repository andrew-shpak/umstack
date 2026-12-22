import { afterEach, expect, it, vi } from 'vitest'
import { flushSync, mount, tick, unmount } from 'svelte'
import Autocomplete from '../src/Autocomplete.svelte'
import DatePicker from '../src/date-picker.svelte'

function renderAutocomplete(selection: (value: string, label: string) => void) {
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(Autocomplete, { target: container, props: { items, onSelectionChange: selection } })
  cleanup = () => unmount(app); flushSync()
  return container
}

function renderDatePicker(change: (value: string) => void) {
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(DatePicker, { target: container, props: { value: '2026-11-13', onValueChange: change } })
  cleanup = () => unmount(app); flushSync()
  return container
}

const items = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry', disabled: true },
]
let cleanup = async () => {}
const flush = async () => { flushSync(); await tick(); flushSync(); await tick() }

afterEach(async () => { await cleanup(); document.body.replaceChildren() })

it('selects suggestions on click only and never commits on pointer press', async () => {
  const selection = vi.fn()
  const container = renderAutocomplete(selection)
  const input = container.querySelector('input')!
  input.focus(); await flush()
  const option = container.querySelectorAll<HTMLElement>('[role="option"]')[1]!
  option.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
  expect(selection).not.toHaveBeenCalled()
  option.click(); await flush()
  expect(selection).toHaveBeenCalledExactlyOnceWith('banana', 'Banana')
  expect(input.value).toBe('Banana')
  expect(input.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(input)
})

it('exposes a named suggestion button that toggles by click without a mouse press', async () => {
  const selection = vi.fn()
  const container = renderAutocomplete(selection)
  const input = container.querySelector('input')!
  const toggle = container.querySelector<HTMLButtonElement>('button[aria-label="Toggle suggestions"]')!
  toggle.click(); await flush()
  expect(input.getAttribute('aria-expanded')).toBe('true')
  toggle.click(); await flush()
  expect(input.getAttribute('aria-expanded')).toBe('false')
  expect(selection).not.toHaveBeenCalled()
})

it('keeps disabled suggestions inert for synthesized click activation', async () => {
  const selection = vi.fn()
  const container = renderAutocomplete(selection)
  container.querySelector<HTMLElement>('[data-disabled="true"]')!.click(); await flush()
  expect(selection).not.toHaveBeenCalled()
  expect(container.querySelector('input')!.value).toBe('')
})

it('commits a calendar day on click and preserves native button activation', async () => {
  const change = vi.fn()
  const container = renderDatePicker(change)
  container.querySelector<HTMLButtonElement>('.date-picker-selector-button')!.click(); await flush()
  const day = container.querySelector<HTMLButtonElement>('.date-picker-calendar-day:not(:disabled)')!
  const expected = day.getAttribute('aria-label')
  day.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
  expect(change).not.toHaveBeenCalled()
  day.click(); await flush()
  expect(container.querySelector<HTMLInputElement>('.date-picker-input')!.value).toBe(expected)
  expect(change).toHaveBeenCalledTimes(1)
  expect(document.activeElement).toBe(container.querySelector('.date-picker-input'))
})
