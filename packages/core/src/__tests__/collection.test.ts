import { afterEach, describe, expect, it, vi } from 'vitest'
import { CollectionController, CollectionState, CollectionTypeahead } from '../collection.js'
import type { CollectionOptions } from '../collection.js'

afterEach(() => document.body.replaceChildren())

const items = [
  { key: 'a', textValue: 'Apple' },
  { key: 'b', textValue: 'Banana' },
  { key: 'c', textValue: 'Cherry', disabled: true },
  { key: 'd', textValue: 'Date' },
]

describe('CollectionState', () => {
  it('distinguishes action-only, single, and multiple selection and suppresses redundant changes', () => {
    const state = new CollectionState()
    state.update({ defaultSelectedKeys: ['a'] }, items)
    expect(state.toggle('b')).toBeUndefined()
    state.update({ selectionMode: 'single' }, items)
    expect(state.selectedKeys).toEqual(['a'])
    expect(state.toggle('b')).toEqual(['b'])
    expect(state.toggle('b')).toEqual([])
    state.update({ selectionMode: 'multiple', disallowEmptySelection: true }, items)
    state.toggle('a')
    expect(state.toggle('a')).toBeUndefined()
    expect(state.toggle('b')).toEqual(['a', 'b'])
  })
  it('uses controlled iterables without mutating them or accepting changes early', () => {
    const state = new CollectionState()
    const keys = new Set(['a'])
    state.update({ selectionMode: 'multiple', selectedKeys: keys.values() }, items)
    expect(state.toggle('b')).toEqual(['a', 'b'])
    expect(state.selectedKeys).toEqual(['a'])
    expect(state.selectedKeys).toEqual(['a'])
    expect([...keys]).toEqual(['a'])
    state.update({ selectionMode: 'multiple', selectedKeys: ['b'] }, items)
    expect(state.selectedKeys).toEqual(['b'])
  })
  it('preserves disabled selections, excludes disabled items from ranges, and toggles all eligible keys', () => {
    const state = new CollectionState()
    state.update({ selectionMode: 'multiple', defaultSelectedKeys: ['c'], disabledKeys: ['b'] }, items)
    expect(state.selectRange('a', 'd', [])).toEqual(['c', 'a', 'd'])
    expect(state.toggle('c')).toBeUndefined()
    expect(state.toggle('b')).toBeUndefined()
    expect(state.toggleAll()).toEqual(['c'])
    expect(state.toggleAll()).toEqual(['c', 'a', 'd'])
    state.update({ selectionMode: 'multiple', disabled: true }, items)
    expect(state.toggleAll()).toBeUndefined()
    expect(state.selectRange('a', 'd')).toBeUndefined()
  })
  it('resolves defaults after async items arrive and filters unavailable keys from the public selection', () => {
    const state = new CollectionState()
    state.update({ selectionMode: 'multiple', defaultSelectedKeys: ['b', 'missing'] }, [])
    expect(state.selectedKeys).toEqual([])
    state.update({ selectionMode: 'multiple' }, items)
    expect(state.selectedKeys).toEqual(['b'])
    state.update({ selectionMode: 'multiple' }, items.filter(item => item.key !== 'b'))
    expect(state.selectedKeys).toEqual([])
  })
  it('refreshes range positions after reordering, replacing, or removing items', () => {
    const state = new CollectionState()
    const options = { selectionMode: 'multiple' as const }
    state.update(options, items)
    expect(state.selectRange('a', 'b')).toEqual(['a', 'b'])
    state.update(options, [items[3]!, items[1]!, items[0]!])
    expect(state.selectRange('d', 'a', [])).toEqual(['d', 'b', 'a'])
    expect(state.selectRange('a', 'd', [])).toBeUndefined()
    state.update(options, [items[0]!, { key: 'new', textValue: 'New' }])
    expect(state.selectRange('d', 'a', [])).toBeUndefined()
    expect(state.selectRange('new', 'a', [])).toEqual(['a', 'new'])
  })
  it('retains first key position and last item metadata for duplicate keys', () => {
    const state = new CollectionState()
    state.update({ selectionMode: 'multiple' }, [
      { key: '', textValue: 'Empty key' },
      { key: 'a', textValue: 'Original', disabled: true },
      { key: 'b', textValue: 'Middle' },
      { key: 'a', textValue: 'Replacement' },
      { key: 'c', textValue: 'Last' },
    ])
    expect(state.selectRange('', 'b', ['missing'])).toEqual(['', 'a', 'b'])
    expect(state.selectRange('a', 'c', [])).toEqual(['a', 'b', 'c'])
    expect(state.toggleAll()).toEqual(['a', 'b', 'c', ''])
  })
  it('keeps controlled selection ordering and unique registered keys in each mode', () => {
    const state = new CollectionState()
    const options = { selectedKeys: ['missing', 'b', 'b', 'a', 'missing', 'd'] }
    state.update({ ...options, selectionMode: 'single' }, items)
    expect(state.selectedKeys).toEqual(['b'])
    state.update({ ...options, selectionMode: 'multiple' }, items)
    expect(state.selectedKeys).toEqual(['b', 'a', 'd'])
    expect(state.selectRange('a', 'b', (function* () { yield 'b'; yield 'b'; yield 'missing' })())).toEqual(['b', 'a'])
    expect(state.selectedKeys).toEqual(['b', 'a', 'd'])
    state.update({ ...options, selectionMode: 'none' }, items)
    expect(state.selectedKeys).toEqual([])
  })
})

describe('CollectionTypeahead', () => {
  const labels = [{ key: 'a', textValue: 'Apple' }, { key: 'b', textValue: 'Apricot' }, { key: 'c', textValue: 'Éclair' }, { key: 'd', textValue: 'Banana' }]
  it('cycles repeated letters, buffers a word, and starts a new query after a pause', () => {
    const search = new CollectionTypeahead()
    expect(search.search(labels, 'd', 'a', 1000)).toBe('a')
    expect(search.search(labels, 'a', 'a', 1100)).toBe('b')
    search.reset()
    expect(search.search(labels, 'd', 'a', 2000)).toBe('a')
    expect(search.search(labels, 'a', 'p', 2100)).toBe('a')
    expect(search.search(labels, 'a', 'r', 2200)).toBe('b')
    expect(search.search(labels, 'b', 'B', 3000)).toBe('d')
  })
  it('matches accents and can start with no current item', () => {
    const search = new CollectionTypeahead()
    expect(search.search(labels, undefined, 'a', 1000)).toBe('a')
    expect(search.search(labels, 'a', 'e', 2000)).toBe('c')
    expect(search.search([], undefined, 'x', 3000)).toBeUndefined()
  })
})

describe('CollectionController', () => {
  function setup(kind: 'listbox' | 'menu', options: CollectionOptions = {}) {
    const root = document.createElement('div')
    root.dataset.collection = ''
    root.setAttribute('role', kind)
    for (const entry of items) {
      const node = document.createElement('div')
      node.dataset.collectionItem = ''
      node.dataset.key = entry.key
      node.textContent = entry.textValue
      if (entry.disabled) node.setAttribute('data-item-disabled', '')
      root.append(node)
    }
    document.body.append(root)
    const controller = new CollectionController(root, kind)
    root.addEventListener('focusin', event => controller.focusIn(event))
    root.addEventListener('focusout', event => controller.focusOut(event))
    root.addEventListener('click', event => controller.click(event))
    root.addEventListener('keydown', event => controller.keydown(event))
    controller.update(options)
    const item = (key: string) => root.querySelector<HTMLElement>(`[data-key="${key}"]`)!
    const press = (target: HTMLElement, key: string, extra: KeyboardEventInit = {}) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
      target.dispatchEvent(event)
      return event
    }
    return { root, controller, item, press }
  }

  it('manages listbox ARIA roles, multi-selection keyboard ranges, Ctrl+A, loop boundaries, and focus recovery', () => {
    const onSelectionChange = vi.fn()
    const { root, controller, item, press } = setup('listbox', {
      selectionMode: 'multiple',
      loop: false,
      onSelectionChange,
    })

    expect(root.getAttribute('aria-multiselectable')).toBe('true')
    expect(item('a').getAttribute('role')).toBe('option')
    expect(item('a').tabIndex).toBe(0)
    expect(item('c').getAttribute('aria-disabled')).toBe('true')

    item('a').focus()
    press(item('a'), 'ArrowUp')
    expect(document.activeElement).toBe(item('a'))

    press(item('a'), 'ArrowDown')
    expect(document.activeElement).toBe(item('b'))
    press(item('b'), 'ArrowDown')
    expect(document.activeElement).toBe(item('d'))

    press(item('d'), 'Home')
    expect(document.activeElement).toBe(item('a'))
    press(item('a'), 'ArrowDown', { shiftKey: true })
    expect(controller.state.selectedKeys).toEqual(['a', 'b'])

    press(item('b'), 'a', { ctrlKey: true })
    expect(controller.state.selectedKeys).toEqual(['a', 'b', 'd'])

    item('b').focus()
    item('b').remove()
    controller.update({ selectionMode: 'multiple', loop: false, onSelectionChange })
    expect(document.activeElement).toBe(item('a'))
  })

  it('manages menu roles, horizontal RTL arrows, disabled focusability, and Escape/Tab/select close callbacks', () => {
    const onClose = vi.fn()
    const onAction = vi.fn()
    const { root, item, press } = setup('menu', {
      selectionMode: 'single',
      orientation: 'horizontal',
      onClose,
      onAction,
    })

    expect(item('a').getAttribute('role')).toBe('menuitemradio')
    expect(item('a').getAttribute('aria-checked')).toBe('false')
    expect(item('a').hasAttribute('aria-selected')).toBe(false)

    root.style.direction = 'rtl'
    item('a').focus()
    press(item('a'), 'ArrowLeft')
    expect(document.activeElement).toBe(item('b'))
    press(item('b'), 'ArrowLeft')
    expect(document.activeElement).toBe(item('c'))

    item('c').click()
    expect(onAction).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()

    press(item('c'), 'ArrowRight')
    expect(document.activeElement).toBe(item('b'))
    press(item('b'), 'Enter')
    expect(onAction).toHaveBeenCalledExactlyOnceWith('b')
    expect(onClose).toHaveBeenLastCalledWith('select')
    expect(item('b').getAttribute('aria-checked')).toBe('true')

    press(item('b'), 'Escape')
    expect(onClose).toHaveBeenLastCalledWith('escape')
    press(item('b'), 'Tab')
    expect(onClose).toHaveBeenLastCalledWith('tab')
  })
})
