import { flush } from 'solid-js'
import { render } from '@solidjs/web'
import { afterEach, expect, it, vi } from 'vitest'
import { DatePicker } from '../src/date-picker.js'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

function openPicker() {
  const change = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  cleanup = render(() => <DatePicker name="due" defaultValue="2026-03-10" onValueChange={change} />, container)
  flush()
  container.querySelector<HTMLElement>('.date-picker-input')!.click()
  flush()
  const day = container.querySelector<HTMLButtonElement>('[aria-label="2026-03-12"]')!
  return { change, day, value: () => container.querySelector<HTMLInputElement>('input[name="due"]')!.value }
}

// Enter, Space and assistive technology activate a button with a click that has no mousedown before it.
it('selects a day that is activated without a mouse', () => {
  const { change, day, value } = openPicker()
  day.click()
  flush()
  expect(value()).toBe('2026-03-12')
  expect(change.mock.calls).toEqual([['2026-03-12']])
  expect(document.activeElement).toBe(document.querySelector('.date-picker-input'))
})

it('does not select a day on a right mouse press', () => {
  const { change, day, value } = openPicker()
  day.dispatchEvent(new MouseEvent('mousedown', { button: 2, bubbles: true, cancelable: true }))
  flush()
  expect(value()).toBe('2026-03-10')
  expect(change).not.toHaveBeenCalled()
})
