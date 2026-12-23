import { flushSync, mount, unmount } from 'svelte'
import { afterEach, expect, it } from 'vitest'
import InputOTP from '../src/InputOTP.svelte'

afterEach(() => document.body.replaceChildren())

function render(props: Record<string, unknown>) {
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(InputOTP, { target: container, props: { length: 6, value: '1234', ...props } })
  flushSync()
  const cells = [...container.querySelectorAll('input')]
  return { cells, app, text: () => cells.map(cell => cell.value).join('') }
}

function paste(target: HTMLElement, text: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
  target.dispatchEvent(event)
  flushSync()
}

it('keeps a read-only code unchanged on paste and Backspace', async () => {
  const { cells, app, text } = render({ readOnly: true })
  paste(cells[0]!, '999999')
  cells[4]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }))
  flushSync()
  expect(text()).toBe('1234')
  await unmount(app)
})

it('ignores pasted text without digits instead of clearing the code', async () => {
  const { cells, app, text } = render({})
  paste(cells[0]!, 'not a code')
  expect(text()).toBe('1234')
  paste(cells[0]!, '98-76-54')
  expect(text()).toBe('987654')
  await unmount(app)
})

it('moves focus to the next cell after a digit', async () => {
  const { cells, app, text } = render({ value: '' })
  cells[0]!.focus()
  cells[0]!.value = '7'
  cells[0]!.dispatchEvent(new Event('input', { bubbles: true }))
  flushSync()
  expect(text()).toBe('7')
  expect(document.activeElement).toBe(cells[1])
  await unmount(app)
})
