import { createApp, h, type VNode } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import ListboxItem from '../src/ListboxItem.vue'
import MenuItem from '../src/MenuItem.vue'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

function mount(render: () => VNode) {
  const container = document.createElement('div')
  document.body.append(container)
  const app = createApp({ render })
  app.mount(container)
  cleanup = () => app.unmount()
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
  const container = mount(() => h('div', [
    h(Item, { onClick: click }, { default: () => ['Rename ', h('button', { type: 'button' }, 'Help')] }),
    h(Item, { disabled: true, onClick: click }, { default: () => 'Delete' }),
  ]))
  const [item, disabled] = container.querySelectorAll(`[role="${role}"]`)
  expect([press(item!, 'Enter'), press(item!, ' '), press(item!, 'a')]).toEqual([true, true, false])
  expect(click).toHaveBeenCalledTimes(2)
  // The nested control handles its own keys, and a disabled item stays inert.
  expect([press(item!.querySelector('button')!, 'Enter'), press(disabled!, 'Enter')]).toEqual([false, false])
  expect(click).toHaveBeenCalledTimes(2)
})
