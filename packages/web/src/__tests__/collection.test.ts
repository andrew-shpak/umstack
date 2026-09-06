import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmListbox, UmListboxItem, UmListboxSection } from '../elements/um-listbox.js'
import { UmMenu, UmMenuItem, UmMenuSection } from '../elements/um-menu.js'
import type { CollectionElement } from '../elements/collection.js'

beforeAll(() => {
  for (const [name, constructor] of Object.entries({ 'um-listbox': UmListbox, 'um-listbox-item': UmListboxItem,
    'um-listbox-section': UmListboxSection, 'um-menu': UmMenu, 'um-menu-item': UmMenuItem, 'um-menu-section': UmMenuSection })) {
    if (!customElements.get(name)) customElements.define(name, constructor)
  }
})
afterEach(() => document.body.replaceChildren())
const flush = () => new Promise<void>(resolve => queueMicrotask(resolve))
function press(node: Element, key: string, options: KeyboardEventInit = {}) {
  node.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options }))
}

describe.each(['listbox', 'menu'] as const)('%s collection behavior', kind => {
  function mount(attributes = '', content?: string) {
    document.body.innerHTML = `<um-${kind} label="Choices" ${attributes}>${content ?? `
      <um-${kind}-item value="a" selected><strong>Apple</strong></um-${kind}-item>
      <um-${kind}-item value="b">Banana</um-${kind}-item>
      <um-${kind}-item value="c" disabled>Cherry</um-${kind}-item>
      <um-${kind}-item value="d">Date</um-${kind}-item>`}</um-${kind}>`
    const collection = document.querySelector<CollectionElement>(`um-${kind}`)!
    collection.syncCollection()
    const nodes = [...collection.querySelectorAll<HTMLElement>('[data-collection-item]')]
    return { collection, nodes, root: collection.querySelector<HTMLElement>('[data-collection]')! }
  }

  it('activates with click, Enter, and Space once per gesture, suppressing disabled actions and repeats', () => {
    const { collection, nodes } = mount()
    const action = vi.fn()
    collection.addEventListener('um-action', action)
    nodes[0]!.querySelector('strong')!.click()
    press(nodes[1]!, 'Enter')
    press(nodes[1]!, ' ', { repeat: true })
    press(nodes[1]!, ' ')
    nodes[2]!.click()
    press(nodes[2]!, 'Enter')
    expect(action.mock.calls.map(([event]) => event.detail.key)).toEqual(['a', 'b', 'b'])
    expect(collection.selectedKeys).toEqual([])
  })

  it('supports single/multiple selection, selected keys properties, and empty-selection constraints', () => {
    const { collection, nodes } = mount('selection-mode="single" disallow-empty-selection')
    const change = vi.fn()
    collection.addEventListener('um-selection-change', change)
    expect(collection.selectedKeys).toEqual(['a'])
    nodes[1]!.click()
    expect(collection.selectedKeys).toEqual(['b'])
    nodes[1]!.click()
    expect(change).toHaveBeenCalledOnce()
    collection.setAttribute('selection-mode', 'multiple')
    nodes[0]!.click()
    expect(collection.selectedKeys).toEqual(['b', 'a'])
    collection.selectedKeys = ['d']
    expect(change).toHaveBeenCalledTimes(2)
    nodes[0]!.click()
    expect(collection.selectedKeys).toEqual(['d', 'a'])
    const attribute = kind === 'menu' ? 'aria-checked' : 'aria-selected'
    expect(nodes[0]!.getAttribute(attribute)).toBe('true')
    expect(nodes[1]!.getAttribute(attribute)).toBe('false')
    if (kind === 'menu') expect(nodes[0]!.getAttribute('role')).toBe('menuitemcheckbox')
  })

  it('uses one tab stop and arrow/Home/End navigation without selecting, with distinct disabled menu focus', () => {
    const { collection, root, nodes } = mount('selection-mode="single"')
    collection.focus()
    expect(document.activeElement).toBe(nodes[0])
    expect(root.querySelectorAll('[tabindex="0"]')).toHaveLength(1)
    press(nodes[0]!, 'ArrowDown')
    expect(document.activeElement).toBe(nodes[1])
    press(nodes[1]!, 'ArrowDown')
    expect(document.activeElement).toBe(nodes[kind === 'menu' ? 2 : 3])
    press(document.activeElement!, 'End')
    expect(document.activeElement).toBe(nodes[3])
    press(nodes[3]!, 'ArrowDown')
    expect(document.activeElement).toBe(nodes[0])
    press(nodes[0]!, 'End')
    press(nodes[3]!, 'Home')
    expect(document.activeElement).toBe(nodes[0])
    expect(collection.selectedKeys).toEqual(['a'])
    collection.setAttribute('loop', 'false')
    press(nodes[0]!, 'ArrowUp')
    expect(document.activeElement).toBe(nodes[0])
  })

  it('supports typeahead, RTL horizontal navigation, range selection, and select all excluding disabled keys', () => {
    const { collection, nodes, root } = mount('selection-mode="multiple"')
    collection.focus()
    press(nodes[0]!, 'd')
    expect(document.activeElement).toBe(nodes[3])
    collection.setAttribute('orientation', 'horizontal')
    root.style.direction = 'rtl'
    press(nodes[3]!, 'ArrowRight')
    expect(document.activeElement).toBe(nodes[kind === 'menu' ? 2 : 1])
    nodes[0]!.focus()
    press(nodes[0]!, 'End', { shiftKey: true })
    expect(collection.selectedKeys).toEqual(['a', 'b', 'd'])
    press(nodes[3]!, 'a', { ctrlKey: true })
    expect(collection.selectedKeys).toEqual([])
    collection.disabledKeys = ['b']
    press(nodes[3]!, 'a', { metaKey: true })
    expect(collection.selectedKeys).toEqual(['a', 'd'])
    expect(nodes[1]!.getAttribute('aria-disabled')).toBe('true')
  })

  it('preserves custom content and nodes across reconnects and section-title updates without duplicate events', async () => {
    const { collection, nodes } = mount('selection-mode="multiple"', `<um-${kind}-section title="Fruit">
      <um-${kind}-item value="a"><strong>Apple</strong></um-${kind}-item>
      <um-${kind}-item value="b">Banana</um-${kind}-item></um-${kind}-section>`)
    nodes[1]!.click()
    const section = collection.querySelector(`um-${kind}-section`)!
    section.setAttribute('title', 'Fresh fruit')
    expect(section.querySelector('[role="group"]')!.getAttribute('aria-label')).toBe('Fresh fruit')
    expect(section.querySelector('strong')!.textContent).toBe('Apple')
    collection.remove()
    document.body.append(collection)
    expect(collection.querySelectorAll('[data-collection-item]')[1]).toBe(nodes[1])
    expect(collection.selectedKeys).toEqual(['b'])
    const action = vi.fn()
    collection.addEventListener('um-action', action)
    nodes[0]!.click()
    expect(action).toHaveBeenCalledOnce()
    collection.insertAdjacentHTML('beforeend', `<um-${kind}-item value="d">Date</um-${kind}-item>`)
    await flush()
    expect(collection.querySelector('[data-collection] [data-key="d"]')).not.toBeNull()
    nodes[1]!.focus()
    section.querySelector(`[value="b"]`)!.remove()
    await flush()
    expect(document.activeElement).toBe(nodes[0])
  })

  it('honors changed selected/disabled attributes, whole-group disabled state, and initially empty content', async () => {
    const { collection, nodes, root } = mount('selection-mode="multiple"')
    collection.querySelector('[value="a"]')!.removeAttribute('selected')
    expect(collection.selectedKeys).toEqual([])
    collection.querySelector('[value="d"]')!.setAttribute('selected', '')
    expect(collection.selectedKeys).toEqual(['d'])
    collection.setAttribute('disabled', '')
    nodes[0]!.click()
    expect(collection.selectedKeys).toEqual(['d'])
    expect(nodes.every(node => node.tabIndex === -1)).toBe(true)
    expect(root.tabIndex).toBe(-1)
    collection.removeAttribute('disabled')
    expect(nodes[2]!.getAttribute('aria-disabled')).toBe('true')
    root.replaceChildren()
    await flush()
    expect(root.tabIndex).toBe(0)
    expect(collection.selectedKeys).toEqual([])
  })

  it('ignores nested interactive controls and isolates nested collections', () => {
    const { collection, nodes } = mount('', `<um-${kind}-item value="a">Apple <button>Details</button></um-${kind}-item>
      <um-${kind} label="Nested"><um-${kind}-item value="nested">Nested choice</um-${kind}-item></um-${kind}>`)
    const action = vi.fn()
    collection.addEventListener('um-action', action)
    nodes[0]!.querySelector('button')!.click()
    expect(action).not.toHaveBeenCalled()
    nodes[1]!.click()
    expect(action.mock.calls.map(([event]) => event.detail.key)).toEqual(['nested'])
    expect(nodes[0]!.tabIndex).toBe(0)
  })

  it('supports empty-string identities and tracks explicit selection when an item value changes', () => {
    const { collection, nodes, root } = mount('selection-mode="single"', `<um-${kind}-item value="" selected>None</um-${kind}-item><um-${kind}-item value="b">Banana</um-${kind}-item>`)
    collection.focus()
    expect(document.activeElement).toBe(nodes[0])
    expect(collection.selectedKeys).toEqual([''])
    expect(root.tabIndex).toBe(-1)
    press(nodes[0]!, 'End')
    press(nodes[1]!, 'Home')
    expect(document.activeElement).toBe(nodes[0])
    collection.querySelector('[value=""]')!.setAttribute('value', 'empty')
    expect(collection.selectedKeys).toEqual(['empty'])
    expect(document.activeElement).toBe(nodes[0])
  })

  it('keeps dynamically appended section items and replacement labels inside their semantic wrappers', async () => {
    const { collection, root } = mount('', `<um-${kind}-section title="Fruit"><um-${kind}-item value="a">Apple</um-${kind}-item></um-${kind}-section>`)
    const section = collection.querySelector(`um-${kind}-section`)!
    section.insertAdjacentHTML('beforeend', `<um-${kind}-item value="b">Banana</um-${kind}-item>`)
    await flush()
    const banana = section.querySelector(`[value="b"]`)!
    expect(banana.closest('[role="group"]')!.getAttribute('aria-label')).toBe('Fruit')
    banana.textContent = 'Blueberry'
    await flush()
    expect(banana.querySelector('[data-collection-item]')!.textContent).toBe('Blueberry')
    collection.innerHTML = `<um-${kind}-item value="new">New item</um-${kind}-item>`
    await flush()
    expect(collection.querySelector('[data-collection]')).toBe(root)
    expect(root.textContent).toBe('New item')
    const action = vi.fn()
    collection.addEventListener('um-action', action)
    root.querySelector<HTMLElement>('[data-key="new"]')!.click()
    expect(action.mock.calls.map(([event]) => event.detail.key)).toEqual(['new'])
  })

  it('moves focus into options that arrive while an empty collection has focus', async () => {
    const { collection, root } = mount('selection-mode="single" default-selected-keys=\'["b"]\'', '')
    collection.focus()
    expect(document.activeElement).toBe(root)
    collection.insertAdjacentHTML('beforeend', `<um-${kind}-item value="b">Banana</um-${kind}-item>`)
    await flush()
    expect(collection.selectedKeys).toEqual(['b'])
    expect(document.activeElement).toBe(collection.querySelector('[data-key="b"]'))
  })
})

it('menu requests close on activation/Escape/Tab and can keep selection menus open', () => {
  document.body.innerHTML = '<um-menu><um-menu-item value="save">Save</um-menu-item></um-menu>'
  const menu = document.querySelector<UmMenu>('um-menu')!
  menu.syncCollection()
  const item = menu.querySelector<HTMLElement>('[role="menuitem"]')!
  const close = vi.fn()
  menu.addEventListener('um-close', close)
  item.click()
  press(item, 'Escape')
  press(item, 'Tab')
  expect(close.mock.calls.map(([event]) => event.detail.reason)).toEqual(['select', 'escape', 'tab'])
  menu.setAttribute('close-on-select', 'false')
  item.click()
  expect(close).toHaveBeenCalledTimes(3)
})
