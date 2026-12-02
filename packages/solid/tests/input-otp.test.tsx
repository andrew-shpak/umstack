import { render } from '@solidjs/web'
import { flush } from 'solid-js'
import { afterEach, expect, it } from 'vitest'
import { InputOTP } from '../src/input-otp.js'

afterEach(() => document.body.replaceChildren())

function mount(readOnly: boolean) {
  const container = document.createElement('div'); document.body.append(container)
  const changes: string[] = []
  const dispose = render(() => <InputOTP length={6} defaultValue="1234" readOnly={readOnly} onChange={value => changes.push(value)} />, container)
  const cells = [...container.querySelectorAll('input')]
  return { cells, changes, dispose, text: () => cells.map(cell => cell.value).join('') }
}

function paste(target: HTMLElement, text: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
  target.dispatchEvent(event)
  flush()
}

it('keeps a read-only code unchanged on paste and Backspace', () => {
  const { cells, changes, dispose, text } = mount(true)
  paste(cells[0]!, '999999')
  cells[4]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }))
  expect(text()).toBe('1234')
  expect(changes).toEqual([])
  dispose()
})

it('ignores pasted text without digits instead of clearing the code', () => {
  const { cells, changes, dispose, text } = mount(false)
  paste(cells[0]!, 'not a code')
  expect(text()).toBe('1234')
  paste(cells[0]!, '98-76-54')
  expect(text()).toBe('987654')
  expect(changes).toEqual(['987654'])
  dispose()
})
