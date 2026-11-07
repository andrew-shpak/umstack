import { afterEach, expect, it } from 'vitest'
import { DialogController } from '../dialog'

const cleanups: AbortController[] = []
afterEach(() => {
  for (const controller of cleanups.splice(0)) controller.abort()
  document.body.replaceChildren()
})

function mount(content: string) {
  const dialog = document.createElement('dialog')
  dialog.innerHTML = content
  dialog.close = () => { dialog.open = false }
  document.body.append(dialog)
  dialog.open = true
  for (const element of dialog.querySelectorAll<HTMLElement>('*')) {
    element.getClientRects = () => [new DOMRect(0, 0, 100, 20)] as unknown as DOMRectList
  }
  const abort = new AbortController()
  cleanups.push(abort)
  new DialogController(dialog, 'focus-test').connect(abort.signal)
  return dialog
}

function tab(element: HTMLElement, shiftKey = false) {
  element.focus()
  const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true })
  element.dispatchEvent(event)
  return event
}

it('cycles Tab and Shift+Tab at the modal boundaries', () => {
  const dialog = mount('<button id="first">First</button><input><button id="last">Last</button>')
  const first = dialog.querySelector<HTMLElement>('#first')!
  const last = dialog.querySelector<HTMLElement>('#last')!
  expect(tab(last).defaultPrevented).toBe(true)
  expect(document.activeElement).toBe(first)
  expect(tab(first, true).defaultPrevented).toBe(true)
  expect(document.activeElement).toBe(last)
})

it('skips disabled, hidden, inert and non-tabbable controls when wrapping', () => {
  const dialog = mount('<button id="first">First</button><input id="last"><button disabled>Disabled</button><span hidden><button>Hidden</button></span><span inert><button>Inert</button></span><button tabindex="-1">Programmatic</button>')
  const first = dialog.querySelector<HTMLElement>('#first')!
  const last = dialog.querySelector<HTMLElement>('#last')!
  tab(last)
  expect(document.activeElement).toBe(first)
  tab(first, true)
  expect(document.activeElement).toBe(last)
})

it('lets a consumer cancel a Tab event before the boundary handler', () => {
  const dialog = mount('<button id="first">First</button><button id="last">Last</button>')
  const last = dialog.querySelector<HTMLElement>('#last')!
  last.addEventListener('keydown', event => event.preventDefault())
  tab(last)
  expect(document.activeElement).toBe(last)
})

it('uses the checked radio as the single tab stop for its group', () => {
  const dialog = mount('<input type="radio" name="mode" value="one"><input id="chosen" type="radio" name="mode" value="two" checked><button id="last">Last</button>')
  const chosen = dialog.querySelector<HTMLElement>('#chosen')!
  const last = dialog.querySelector<HTMLElement>('#last')!
  tab(chosen, true)
  expect(document.activeElement).toBe(last)
  tab(last)
  expect(document.activeElement).toBe(chosen)
})

it('respects positive tabindex before ordinary document order', () => {
  const dialog = mount('<button id="last">Last</button><button tabindex="2">Second</button><button id="first" tabindex="1">First</button>')
  const first = dialog.querySelector<HTMLElement>('#first')!
  const last = dialog.querySelector<HTMLElement>('#last')!
  tab(last)
  expect(document.activeElement).toBe(first)
  tab(first, true)
  expect(document.activeElement).toBe(last)
})
