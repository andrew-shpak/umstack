import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { InputOTP, type InputOTPProps } from '../src/input-otp.js'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

function mount(props: InputOTPProps) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  flushSync(() => root.render(<StrictMode><InputOTP length={6} {...props} /></StrictMode>))
  cleanup = () => flushSync(() => root.unmount())
  const cells = [...container.querySelectorAll('input')]
  return { cells, text: () => cells.map(cell => cell.value).join('') }
}

function paste(target: HTMLElement, text: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
  flushSync(() => target.dispatchEvent(event))
}

const backspace = (target: HTMLElement) => flushSync(() =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true })))

it('keeps a read-only code unchanged on paste and Backspace', () => {
  const change = vi.fn()
  const { cells, text } = mount({ defaultValue: '1234', readOnly: true, onChange: change })
  paste(cells[0]!, '999999')
  backspace(cells[4]!)
  expect(text()).toBe('1234')
  expect(change).not.toHaveBeenCalled()
})

it('ignores pasted text without digits instead of clearing the code', () => {
  const change = vi.fn()
  const { cells, text } = mount({ defaultValue: '1234', onChange: change })
  paste(cells[0]!, 'not a code')
  expect(text()).toBe('1234')
  expect(change).not.toHaveBeenCalled()
  paste(cells[0]!, 'code: 98-76-54')
  expect(text()).toBe('987654')
  expect(change.mock.calls).toEqual([['987654']])
})
