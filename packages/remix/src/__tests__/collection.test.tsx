import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Listbox, ListboxItem, ListboxSection } from '../listbox.js'
import { Menu, MenuItem, MenuSection } from '../menu.js'
import type { CollectionOptions } from '@umstack/core'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })
function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}
function press(node: Element, key: string, options: KeyboardEventInit = {}) {
  node.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options }))
  root.flush()
}

describe.each(['listbox', 'menu'] as const)('Remix %s', kind => {
  const Collection = kind === 'menu' ? Menu : Listbox
  const Item = kind === 'menu' ? MenuItem : ListboxItem
  const Section = kind === 'menu' ? MenuSection : ListboxSection
  const selectionAttribute = kind === 'menu' ? 'aria-checked' : 'aria-selected'
  function view(props: CollectionOptions = {}, itemAction?: (key: string) => void) {
    return <Collection label="Choices" {...props}>
      <Section title="Fruit"><Item value="a" onAction={itemAction}>Apple</Item><Item value="b">Banana</Item></Section>
      <Item value="c" disabled>Cherry</Item><Item value="d">Date</Item>
    </Collection>
  }
  const nodes = (container: Element) => [...container.querySelectorAll<HTMLElement>('[data-collection-item]')]

  it('dispatches item and collection actions once with current callbacks and ignores disabled items', () => {
    const action = vi.fn()
    const itemAction = vi.fn()
    const nextAction = vi.fn()
    const c = mount(view({ onAction: action }, itemAction))
    const items = nodes(c)
    items[0]!.click()
    root.flush()
    expect(action).toHaveBeenCalledExactlyOnceWith('a')
    expect(itemAction).toHaveBeenCalledExactlyOnceWith('a')
    root.render(view({ onAction: nextAction }, itemAction))
    press(items[1]!, 'Enter')
    press(items[2]!, ' ')
    items[2]!.click()
    expect(nextAction).toHaveBeenCalledExactlyOnceWith('b')
    expect(action).toHaveBeenCalledOnce()
    expect(c.querySelector('[role="group"]')!.getAttribute('aria-label')).toBe('Fruit')
  })

  it('retains uncontrolled selection after rerenders and supports multiple selection and disallow-empty', () => {
    const selection = vi.fn()
    const c = mount(view({ selectionMode: 'multiple', defaultSelectedKeys: ['a'], disallowEmptySelection: true, onSelectionChange: selection }))
    const items = nodes(c)
    items[0]!.click()
    root.flush()
    expect(selection).not.toHaveBeenCalled()
    items[1]!.click()
    root.flush()
    expect(selection).toHaveBeenCalledExactlyOnceWith(['a', 'b'])
    root.render(view({ selectionMode: 'multiple', onSelectionChange: selection }))
    root.flush()
    expect(items[0]!.getAttribute(selectionAttribute)).toBe('true')
    expect(items[1]!.getAttribute(selectionAttribute)).toBe('true')
    items[0]!.click()
    root.flush()
    expect(selection).toHaveBeenLastCalledWith(['b'])
  })

  it('waits for controlled selection and retains focused DOM nodes through updates', () => {
    const selection = vi.fn()
    const c = mount(view({ selectionMode: 'single', selectedKeys: ['a'], onSelectionChange: selection }))
    const items = nodes(c)
    items[1]!.click()
    root.flush()
    expect(selection).toHaveBeenCalledExactlyOnceWith(['b'])
    expect(items[0]!.getAttribute(selectionAttribute)).toBe('true')
    expect(items[1]!.getAttribute(selectionAttribute)).toBe('false')
    root.render(view({ selectionMode: 'single', selectedKeys: ['b'] }))
    root.flush()
    expect(items[0]!.getAttribute(selectionAttribute)).toBe('false')
    expect(items[1]!.getAttribute(selectionAttribute)).toBe('true')
    expect(document.activeElement).toBe(items[1])
    expect(nodes(c)[1]).toBe(items[1])
  })

  it('uses a single tab stop, typeahead, and arrow navigation independently of selection', () => {
    const c = mount(view({ selectionMode: 'single', defaultSelectedKeys: ['b'] }))
    const items = nodes(c)
    expect(items.map(item => item.tabIndex)).toEqual([-1, 0, -1, -1])
    items[1]!.focus()
    press(items[1]!, 'ArrowDown')
    expect(document.activeElement).toBe(items[kind === 'menu' ? 2 : 3])
    press(document.activeElement!, 'End')
    expect(document.activeElement).toBe(items[3])
    press(items[3]!, 'a')
    expect(document.activeElement).toBe(items[0])
    expect(items[1]!.getAttribute(selectionAttribute)).toBe('true')
    expect(c.querySelectorAll('[data-collection-item][tabindex="0"]')).toHaveLength(1)
  })

  it('handles keyed child removal, renamed sections, explicit child selection, and disabled keys', async () => {
    const c = mount(<Collection label="Choices" selectionMode="multiple">
      <Section title="Fruit"><Item key="a" value="a" selected>Apple</Item><Item key="b" value="b">Banana</Item></Section>
    </Collection>)
    const items = nodes(c)
    items[1]!.focus()
    root.render(<Collection label="Choices" selectionMode="multiple" disabledKeys={['a']}>
      <Section title="Fresh fruit"><Item key="a" value="a" selected={false}>Apple</Item><Item key="d" value="d" selected>Date</Item></Section>
    </Collection>)
    root.flush()
    await new Promise<void>(resolve => queueMicrotask(resolve))
    expect(nodes(c)).toHaveLength(2)
    expect(nodes(c)[0]).toBe(items[0])
    expect(nodes(c)[0]!.getAttribute('aria-disabled')).toBe('true')
    expect(nodes(c)[0]!.getAttribute(selectionAttribute)).toBe('false')
    expect(nodes(c)[1]!.getAttribute(selectionAttribute)).toBe('true')
    expect(c.querySelector('[role="group"]')!.getAttribute('aria-label')).toBe('Fresh fruit')
    expect(document.activeElement).toBe(nodes(c)[1])
  })

  it('supports ranges and select-all without changing disabled values', () => {
    const selection = vi.fn()
    const c = mount(view({ selectionMode: 'multiple', onSelectionChange: selection }))
    const items = nodes(c)
    items[0]!.focus()
    press(items[0]!, 'End', { shiftKey: true })
    expect(selection).toHaveBeenLastCalledWith(['a', 'b', 'd'])
    press(items[3]!, 'Home', { shiftKey: true })
    expect(selection).toHaveBeenLastCalledWith(['a'])
    press(items[0]!, 'End', { shiftKey: true })
    press(items[3]!, 'a', { ctrlKey: true })
    expect(selection).toHaveBeenLastCalledWith([])
  })
})

it('exposes menu radio roles and close requests independently from selection', () => {
  const close = vi.fn()
  const c = mount(<Menu label="Format" selectionMode="single" defaultSelectedKeys={['bold']} onClose={close}>
    <MenuItem value="bold">Bold</MenuItem><MenuItem value="plain">Plain</MenuItem>
  </Menu>)
  const bold = c.querySelector<HTMLElement>('[data-key="bold"]')!
  expect(bold.getAttribute('role')).toBe('menuitemradio')
  expect(bold.getAttribute('aria-checked')).toBe('true')
  press(bold, 'Escape')
  expect(close).toHaveBeenCalledExactlyOnceWith('escape')
  root.render(<Menu label="Format" closeOnSelect={false} onClose={close}><MenuItem value="bold">Bold</MenuItem></Menu>)
  bold.click()
  expect(close).toHaveBeenCalledOnce()
})
