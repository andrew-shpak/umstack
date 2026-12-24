import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { NumberInput, type NumberInputProps } from '../src/number-input.js'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

function mount(props: NumberInputProps) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  flushSync(() => root.render(<StrictMode><NumberInput aria-label="Amount" {...props} /></StrictMode>))
  cleanup = () => flushSync(() => root.unmount())
  const [increase, decrease] = container.querySelectorAll<HTMLButtonElement>('.number-input-stepper')
  return { input: container.querySelector('input')!, increase: increase!, decrease: decrease! }
}

it('reports each stepper press once', () => {
  const change = vi.fn()
  const { input, increase } = mount({ defaultValue: '2', onValueChange: change })
  flushSync(() => increase.click())
  expect(input.value).toBe('3')
  expect(change.mock.calls).toEqual([['3']])
})

it('keeps the value decimals and steps from zero instead of jumping to min', () => {
  const change = vi.fn()
  const { input, increase, decrease } = mount({ defaultValue: '1.25', min: -10, onValueChange: change })
  flushSync(() => increase.click())
  expect(input.value).toBe('2.25')
  input.value = '0'
  flushSync(() => decrease.click())
  expect(input.value).toBe('-1')
  expect(change.mock.calls).toEqual([['2.25'], ['-1']])
})

it('steps on ArrowUp and ArrowDown unless disabled, readOnly, or prevented by caller', () => {
  const change = vi.fn()
  const { input } = mount({ defaultValue: '5', min: 0, max: 10, step: 2, onValueChange: change })

  const up = new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })
  flushSync(() => input.dispatchEvent(up))
  expect(up.defaultPrevented).toBe(true)
  expect(input.value).toBe('7')

  const down = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
  flushSync(() => input.dispatchEvent(down))
  expect(down.defaultPrevented).toBe(true)
  expect(input.value).toBe('5')
  expect(change.mock.calls).toEqual([['7'], ['5']])

  for (const state of [{ disabled: true }, { readOnly: true }]) {
    cleanup()
    change.mockClear()
    const locked = mount({ defaultValue: '5', onValueChange: change, ...state })
    const event = new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })
    flushSync(() => locked.input.dispatchEvent(event))
    expect(locked.input.value).toBe('5')
    expect(change).not.toHaveBeenCalled()
  }

  cleanup()
  change.mockClear()
  const prevented = mount({
    defaultValue: '5',
    onValueChange: change,
    onKeyDown: (e) => e.preventDefault(),
  })
  const blocked = new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })
  flushSync(() => prevented.input.dispatchEvent(blocked))
  expect(blocked.defaultPrevented).toBe(true)
  expect(prevented.input.value).toBe('5')
  expect(change).not.toHaveBeenCalled()
})
