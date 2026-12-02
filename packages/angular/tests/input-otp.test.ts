import '@angular/compiler'
import { createComponent, provideZonelessChangeDetection } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { afterEach, expect, it } from 'vitest'
import { UmInputOtp } from '../dist/input-otp.js'

const cleanups: Array<() => void> = []
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup()
  document.body.replaceChildren()
})

async function mount(readOnly: boolean) {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const host = document.createElement('div')
  document.body.append(host)
  const ref = createComponent(UmInputOtp, { environmentInjector: app.injector, hostElement: host })
  ref.setInput('length', 6)
  ref.setInput('readOnly', readOnly)
  ref.setInput('value', '1234')
  app.attachView(ref.hostView)
  cleanups.push(() => { ref.destroy(); app.destroy() })
  const changes: string[] = []
  ref.instance.valueChange.subscribe(value => changes.push(value))
  app.tick()
  const cells = [...host.querySelectorAll('input')]
  return { app, cells, changes, text: () => cells.map(cell => cell.value).join('') }
}

function paste(target: HTMLElement, text: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
  target.dispatchEvent(event)
}

it('keeps a read-only code unchanged on paste and Backspace', async () => {
  const { app, cells, changes, text } = await mount(true)
  paste(cells[0]!, '999999')
  cells[4]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }))
  app.tick()
  expect(text()).toBe('1234')
  expect(changes).toEqual([])
})

it('ignores pasted text without digits instead of clearing the code', async () => {
  const { app, cells, changes, text } = await mount(false)
  paste(cells[0]!, 'not a code'); app.tick()
  expect(text()).toBe('1234')
  paste(cells[0]!, '98-76-54'); app.tick()
  expect(text()).toBe('987654')
  expect(changes).toEqual(['987654'])
})
