import { flush } from 'solid-js'
import { render } from '@solidjs/web'
import type { JSX } from '@solidjs/web'
import { afterEach, expect, it, vi } from 'vitest'
import { ListboxItem } from '../src/listbox.js'
import { MenuItem } from '../src/menu.js'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

function mount(content: () => JSX.Element) {
  const container = document.createElement('div')
  document.body.append(container)
  cleanup = render(content, container)
  flush()
  return container
}

const press = (target: Element, key: string) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  return event.defaultPrevented
}

it.each([
  ['menuitem', MenuItem],
  ['option', ListboxItem],
] as const)('activates a focused %s with Enter and Space', (role, Item) => {
  const click = vi.fn()
  const container = mount(() => (
    <>
      <Item onClick={click}>Rename <button type="button">Help</button></Item>
      <Item disabled onClick={click}>Delete</Item>
    </>
  ))
  const [item, disabled] = container.querySelectorAll(`[role="${role}"]`)
  expect([press(item!, 'Enter'), press(item!, ' '), press(item!, 'a')]).toEqual([true, true, false])
  expect(click).toHaveBeenCalledTimes(2)
  // The nested control handles its own keys, and a disabled item stays inert.
  expect([press(item!.querySelector('button')!, 'Enter'), press(disabled!, 'Enter')]).toEqual([false, false])
  expect(click).toHaveBeenCalledTimes(2)
})
