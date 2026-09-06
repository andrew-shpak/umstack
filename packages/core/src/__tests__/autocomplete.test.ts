import { describe, expect, it, vi } from 'vitest'
import { AutocompleteState, autocompleteContains } from '../autocomplete.js'

const items = [
  { value: 'cafe', label: 'Café', section: 'Drinks' },
  { value: 'tea', label: 'Tea', disabled: true, section: 'Drinks' },
  { value: 'cake', label: 'Cake', section: 'Food' },
]

describe('AutocompleteState', () => {
  it('filters without accents, skips disabled suggestions, and submits keys instead of labels', () => {
    const selection = vi.fn(), input = vi.fn()
    const state = new AutocompleteState({ items, onSelectionChange: selection, onInputChange: input })
    state.input('cafe')
    state.sync(state.options)
    expect(state.filteredItems.map(item => item.value)).toEqual(['cafe'])
    state.navigate(1)
    expect(state.activeKey).toBe('cafe')
    state.select('cafe')
    state.sync(state.options)
    expect(state.inputValue).toBe('Café')
    expect(state.formValues).toEqual(['cafe'])
    expect(selection).toHaveBeenCalledExactlyOnceWith(['cafe'])
    expect(input).toHaveBeenLastCalledWith('Café')
    state.navigate(1)
    state.navigate(1)
    expect(state.activeKey).toBe('cake')
  })

  it('retains typed queries after clearing the previous selection and validates unmatched text', () => {
    const state = new AutocompleteState({ items, defaultSelectedKeys: ['cafe'], required: true })
    state.input('unmatched')
    state.sync(state.options)
    expect(state.inputValue).toBe('unmatched')
    expect(state.selectedKeys).toEqual([])
    expect(state.formValues).toEqual([])
    expect(state.validationMessage).toBe('Select an option.')
    state.sync({ ...state.options, allowsCustomValue: true })
    expect(state.formValues).toEqual(['unmatched'])
    expect(state.validationMessage).toBe('')
  })

  it('supports controlled selection, query, and open state without accepting rejected changes', () => {
    const selection = vi.fn(), input = vi.fn(), open = vi.fn()
    const options = { items, selectedKeys: ['cafe'], inputValue: 'Café', open: false, onSelectionChange: selection, onInputChange: input, onOpenChange: open }
    const state = new AutocompleteState(options)
    state.select('cake')
    state.sync(options)
    expect(selection).toHaveBeenCalledWith(['cake'])
    expect(state.inputValue).toBe('Café')
    expect(state.formValues).toEqual(['cafe'])
    state.requestOpen(true)
    expect(open).toHaveBeenCalledWith(true)
    expect(state.isOpen).toBe(false)
    state.sync({ ...options, selectedKeys: ['cake'], inputValue: 'Cake', open: true })
    expect(state.formValues).toEqual(['cake'])
    expect(state.isOpen).toBe(true)
  })

  it('keeps selected metadata across asynchronous results, toggles tags, and preserves disabled selections', () => {
    const state = new AutocompleteState({ items, selectionMode: 'multiple', defaultSelectedKeys: ['tea'], required: true })
    state.select('cafe')
    state.sync({ ...state.options, items: [items[2]] })
    expect(state.selectedItems.map(item => item.label)).toEqual(['Tea', 'Café'])
    expect(state.formValues).toEqual(['tea', 'cafe'])
    state.remove('tea')
    expect(state.selectedKeys).toEqual(['tea', 'cafe'])
    state.clear()
    expect(state.selectedKeys).toEqual(['tea'])
    expect(state.validationMessage).toBe('')
  })

  it('uses named sections and renders a bounded window while retaining global option positions', () => {
    const large = Array.from({ length: 1000 }, (_, index) => ({ value: String(index), label: `Item ${index}`, section: index < 500 ? 'First' : 'Second' }))
    const state = new AutocompleteState({ items: large, itemHeight: 40, maxListboxHeight: 200 })
    expect(state.virtualized).toBe(true)
    const view = state.window(20000)
    expect(view.rows.length).toBeLessThanOrEqual(10)
    expect(view.before).toBeGreaterThan(0)
    expect(view.after).toBeGreaterThan(0)
    expect(view.total).toBe(1000)
    expect(view.rows.some(row => row.heading === 'Second')).toBe(true)
    state.navigate('last')
    expect(state.activeKey).toBe('999')
    state.select('999')
    state.sync(state.options)
    expect(state.formValues).toEqual(['999'])
  })

  it('recovers an active key when results change and can bypass filtering for server results', () => {
    const state = new AutocompleteState({ items, filter: false })
    state.input('server query')
    state.navigate('last')
    state.sync({ ...state.options, items: [items[0]] })
    expect(state.activeKey).toBe('cafe')
    expect(state.filteredItems).toHaveLength(1)
    state.sync({ ...state.options, items: [], loading: true })
    expect(state.activeKey).toBeUndefined()
    expect(state.filteredItems).toHaveLength(0)
  })

  it('resets defaults without user notifications and prevents readonly or disabled mutation', () => {
    const selection = vi.fn()
    const state = new AutocompleteState({ items, defaultSelectedKeys: ['cafe'], onSelectionChange: selection })
    state.select('cake')
    state.reset()
    expect(state.formValues).toEqual(['cafe'])
    expect(selection).toHaveBeenCalledOnce()
    state.sync({ ...state.options, readOnly: true })
    state.input('ignored'); state.select('cake'); state.clear(); state.requestOpen(true)
    expect(state.formValues).toEqual(['cafe'])
    expect(state.isOpen).toBe(false)
    state.sync({ ...state.options, readOnly: false, disabled: true })
    state.remove('cafe')
    expect(state.formValues).toEqual(['cafe'])
  })
})

it('uses locale-aware casing and a caller-provided filter', () => {
  expect(autocompleteContains('İstanbul', 'istan', 'tr')).toBe(true)
  const state = new AutocompleteState({ items, filter: (text, query) => text.endsWith(query) })
  state.input('é')
  expect(state.filteredItems.map(item => item.value)).toEqual(['cafe'])
})

it('retains a query when a controlled owner synchronously accepts clearing the selection', () => {
  let selectedKeys = ['cafe']
  const options = { items, selectedKeys, onSelectionChange: (keys: string[]) => {
    selectedKeys = keys
    state.sync({ ...options, selectedKeys })
  } }
  const state = new AutocompleteState(options)
  state.input('cake')
  state.sync({ ...options, selectedKeys })
  expect(state.inputValue).toBe('cake')
  expect(state.filteredItems.map(item => item.value)).toEqual(['cake'])
})
