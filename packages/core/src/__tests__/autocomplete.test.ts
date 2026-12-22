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
    state.sync({ ...state.options, items: [items[2]!] })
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

  it.each([true, false])('filters once per window with virtualization %s', virtualized => {
    const filter = vi.fn((text: string, query: string) => text.includes(query))
    const state = new AutocompleteState({ items, filter, virtualized, selectionMode: 'multiple', defaultInputValue: 'a' })
    filter.mockClear()
    const view = state.window()
    expect(filter).toHaveBeenCalledTimes(items.length)
    expect(view.total).toBe(3)
    expect(view.rows.filter(row => row.item)).toHaveLength(3)
  })

  it('normalizes the query once and allocates row keys only for visible matches', () => {
    let keyReads = 0
    const large = Array.from({ length: 1000 }, (_, index) => ({
      get value() { keyReads++; return String(index) }, label: `Café ${index}`,
    }))
    const state = new AutocompleteState({ items: large, selectionMode: 'multiple', defaultInputValue: 'cafe', itemHeight: 40, maxListboxHeight: 200 })
    keyReads = 0
    const normalize = vi.spyOn(String.prototype, 'toLocaleLowerCase')
    let view: ReturnType<AutocompleteState['window']>
    try {
      view = state.window(20000)
      expect(normalize).toHaveBeenCalledTimes(large.length + 1)
    } finally { normalize.mockRestore() }
    expect(view.total).toBe(1000)
    expect(view.rows).toHaveLength(10)
    expect(keyReads).toBe(10)
    expect(view.rows[0]!.position).toBe(499)
  })

  it('preserves grouping, positions and spacer heights at every window boundary', () => {
    const state = new AutocompleteState({ items: Array.from({ length: 60 }, (_, index) => ({
      value: String(index), label: `Item ${index}`, section: [undefined, 'First', '', 'Second'][index % 4],
    })), itemHeight: 40, maxListboxHeight: 200 })
    const rows = state.rows
    expect(rows.filter(row => row.heading).map(row => row.heading)).toEqual(['First', 'Second'])
    expect(rows.flatMap(row => row.position ?? [])).toEqual(Array.from({ length: 60 }, (_, index) => index + 1))
    for (let scroll = -40; scroll <= (rows.length + 5) * 40; scroll += 20) {
      const start = Math.max(0, Math.min(rows.length - 1, Math.floor(scroll / 40)) - 2)
      const end = Math.min(rows.length, start + 10)
      expect(state.window(scroll)).toEqual({ rows: rows.slice(start, end), before: start * 40, after: (rows.length - end) * 40, total: 60 })
    }
    state.sync({ ...state.options, items: [] })
    expect(state.window(1000)).toEqual({ rows: [], before: 0, after: 0, total: 0 })
  })

  it('uses current query, locale, filters and results after owner updates', () => {
    const state = new AutocompleteState({ items: [{ value: 'city', label: 'Istanbul' }], inputValue: 'ı', selectionMode: 'multiple', locale: 'tr' })
    expect(state.window().total).toBe(1)
    state.sync({ ...state.options, locale: 'en' })
    expect(state.window().total).toBe(0)
    state.sync({ ...state.options, filter: false })
    expect(state.window().total).toBe(1)
    state.sync({ ...state.options, filter: undefined, inputValue: 'cake', items })
    expect(state.window().rows.filter(row => row.item).map(row => row.item?.value)).toEqual(['cake'])
    state.sync({ ...state.options, inputValue: '' })
    expect(state.window().total).toBe(3)
  })

  it('recovers an active key when results change and can bypass filtering for server results', () => {
    const state = new AutocompleteState({ items, filter: false })
    state.input('server query')
    state.navigate('last')
    state.sync({ ...state.options, items: [items[0]!] })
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

it('finishes selection, input, and popup state before notifying consumers', () => {
  const observations: unknown[] = []
  const record = () => observations.push([state.selectedKeys, state.inputValue, state.isOpen, state.activeKey, state.formValues, state.validationMessage])
  const state = new AutocompleteState({ items, required: true, defaultOpen: true, onSelectionChange: record, onInputChange: record, onOpenChange: record })
  state.navigate('last')
  state.select('cake')
  expect(observations).toEqual(Array.from({ length: 3 }, () => [['cake'], 'Cake', false, undefined, ['cake'], '']))
  observations.length = 0
  state.clear()
  expect(observations).toEqual(Array.from({ length: 2 }, () => [[], '', false, undefined, [], 'Select an option.']))
})

it('synchronizes subscribers before callbacks and removes subscriptions on disposal', () => {
  const calls: string[] = []
  const state = new AutocompleteState({ items, onSelectionChange: () => calls.push('selection'), onInputChange: () => calls.push('input') })
  const unsubscribe = state.subscribe(() => calls.push(`sync:${state.formValues.join(',')}`))
  state.select('cafe')
  expect(calls).toEqual(['sync:cafe', 'selection', 'input'])
  calls.length = 0
  state.sync({ ...state.options, selectedKeys: ['cake'] })
  expect(calls).toEqual(['sync:cake'])
  unsubscribe()
  state.sync(state.options)
  expect(calls).toEqual(['sync:cake'])
})

it('allows a selection callback to replace results without discarding the committed label', () => {
  const state = new AutocompleteState({ items, onSelectionChange: () => state.sync({ ...state.options, items: [] }) })
  state.select('cake')
  expect(state.inputValue).toBe('Cake')
  expect(state.formValues).toEqual(['cake'])
  expect(state.selectedItems).toEqual([items[2]])
})

it('keeps controlled form state until selection and input owners accept the request', () => {
  const seen: string[][] = []
  const options = { items, selectedKeys: ['cafe'], inputValue: 'Café', onSelectionChange: (keys: string[]) => {
    seen.push(state.formValues)
    state.sync({ ...options, selectedKeys: keys, inputValue: 'Cake' })
    seen.push(state.formValues)
  } }
  const state = new AutocompleteState(options)
  state.select('cake')
  expect(seen).toEqual([['cafe'], ['cake']])
})
