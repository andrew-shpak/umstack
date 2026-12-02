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
