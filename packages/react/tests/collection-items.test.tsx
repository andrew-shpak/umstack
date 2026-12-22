import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ListboxItem } from '../src/listbox.js'
import { MenuItem } from '../src/menu.js'

let cleanup = async () => {}
beforeEach(() => { (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true })
afterEach(async () => { await cleanup(); document.body.replaceChildren() })

async function mount(content: ReactNode) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  cleanup = async () => act(() => root.unmount())
  await act(() => root.render(content))
  return container
}

const press = (target: Element, key: string, repeat = false) => {
  const event = new KeyboardEvent('keydown', { key, repeat, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  return event.defaultPrevented
}

it.each([
  ['menuitem', MenuItem],
  ['option', ListboxItem],
] as const)('activates a focused %s with Enter and Space', async (role, Item) => {
  const click = vi.fn()
  const container = await mount(
    <>
      <Item onClick={click}>Rename <button type="button">Help</button></Item>
      <Item disabled onClick={click}>Delete</Item>
    </>,
  )
  const [item, disabled] = container.querySelectorAll(`[role="${role}"]`)
  expect([press(item!, 'Enter'), press(item!, ' '), press(item!, 'a')]).toEqual([true, true, false])
  expect(click).toHaveBeenCalledTimes(2)
  // A held key would switch an option of a multi-select list on and off.
  expect(press(item!, ' ', true)).toBe(true)
  expect(click).toHaveBeenCalledTimes(2)
  // The nested control handles its own keys, and a disabled item stays inert.
  expect([press(item!.querySelector('button')!, 'Enter'), press(disabled!, 'Enter')]).toEqual([false, false])
  expect(click).toHaveBeenCalledTimes(2)
})
