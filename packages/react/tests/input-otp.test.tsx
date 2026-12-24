import { StrictMode, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { InputOTP, type InputOTPProps } from '../src/input-otp.js'

let cleanup = () => {}
afterEach(() => { cleanup(); vi.useRealTimers(); document.body.replaceChildren() })

function mount(props: InputOTPProps) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  flushSync(() => root.render(<StrictMode><InputOTP length={6} {...props} /></StrictMode>))
  cleanup = () => flushSync(() => root.unmount())
  const cells = [...container.querySelectorAll<HTMLInputElement>('.input-otp-cell')]
  return { container, cells, values: () => cells.map(cell => cell.value), text: () => cells.map(cell => cell.value).join('') }
}

function setCellInput(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
  setter.call(input, value)
  flushSync(() => input.dispatchEvent(new Event('input', { bubbles: true })))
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

it('keeps later digits in place when clearing a middle cell, both uncontrolled and controlled', () => {
  const onChange = vi.fn()
  const { cells, values } = mount({ length: 4, defaultValue: '1234', onChange })
  setCellInput(cells[1]!, '')
  expect(values()).toEqual(['1', '', '3', '4'])
  expect(onChange).toHaveBeenCalledExactlyOnceWith('134')

  cleanup()

  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  let setExternal: (next: string) => void = () => {}
  function Controlled() {
    const [code, setCode] = useState('1234')
    setExternal = setCode
    return <InputOTP length={4} value={code} onChange={setCode} />
  }
  flushSync(() => root.render(<StrictMode><Controlled /></StrictMode>))
  cleanup = () => flushSync(() => root.unmount())
  const controlledCells = [...container.querySelectorAll<HTMLInputElement>('.input-otp-cell')]
  setCellInput(controlledCells[1]!, '')
  expect(controlledCells.map(cell => cell.value)).toEqual(['1', '', '3', '4'])

  // External value change that differs from joined cells rebuilds positions from the controlled value
  flushSync(() => setExternal('98'))
  expect(controlledCells.map(cell => cell.value)).toEqual(['9', '8', '', ''])
})

it('distributes multi-digit one-time-code autofill forward and fires onComplete once per completed code', () => {
  const onChange = vi.fn()
  const onComplete = vi.fn()
  const { container, cells, values } = mount({
    length: 6,
    'aria-label': 'Verification code',
    onChange,
    onComplete,
  })
  expect(container.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('Verification code')

  setCellInput(cells[0]!, '123456')
  expect(values()).toEqual(['1', '2', '3', '4', '5', '6'])
  expect(onChange).toHaveBeenCalledExactlyOnceWith('123456')
  expect(onComplete).toHaveBeenCalledExactlyOnceWith('123456')

  // Re-pasting the identical completed code does not re-fire onComplete
  paste(cells[0]!, '123456')
  expect(onComplete).toHaveBeenCalledTimes(1)

  // Becoming incomplete and re-completing fires onComplete again
  backspace(cells[5]!)
  expect(values()).toEqual(['1', '2', '3', '4', '5', ''])
  setCellInput(cells[5]!, '6')
  expect(onComplete).toHaveBeenCalledTimes(2)
})

it('submits the joined code via FormData and restores defaultValue on uncontrolled native form reset', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const onChange = vi.fn()
  const onComplete = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  flushSync(() =>
    root.render(
      <StrictMode>
        <form>
          <InputOTP length={4} name="otp" defaultValue="12" onChange={onChange} onComplete={onComplete} />
        </form>
      </StrictMode>,
    ),
  )
  cleanup = () => flushSync(() => root.unmount())
  const form = container.querySelector('form')!
  const cells = [...container.querySelectorAll<HTMLInputElement>('.input-otp-cell')]

  expect(new FormData(form).get('otp')).toBe('12')
  setCellInput(cells[2]!, '34')
  expect(new FormData(form).get('otp')).toBe('1234')
  expect(onComplete).toHaveBeenCalledExactlyOnceWith('1234')

  onChange.mockClear()
  onComplete.mockClear()
  const cancel = (e: Event) => e.preventDefault()
  form.addEventListener('reset', cancel)
  form.reset()
  flushSync(() => { vi.runAllTimers() })
  expect(cells.map(cell => cell.value)).toEqual(['1', '2', '3', '4'])
  expect(new FormData(form).get('otp')).toBe('1234')
  form.removeEventListener('reset', cancel)

  form.reset()
  flushSync(() => { vi.runAllTimers() })
  expect(cells.map(cell => cell.value)).toEqual(['1', '2', '', ''])
  expect(new FormData(form).get('otp')).toBe('12')
  expect(onChange).not.toHaveBeenCalled()
  expect(onComplete).not.toHaveBeenCalled()
})
