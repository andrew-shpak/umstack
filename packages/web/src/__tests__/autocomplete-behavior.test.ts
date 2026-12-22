import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { UmAutocomplete } from '../elements/um-autocomplete.js'
import { UmMultiAutocomplete } from '../elements/um-multi-autocomplete.js'

beforeAll(() => {
  if (!customElements.get('um-autocomplete')) customElements.define('um-autocomplete', UmAutocomplete)
  if (!customElements.get('um-multi-autocomplete')) customElements.define('um-multi-autocomplete', UmMultiAutocomplete)
  // jsdom lacks popover visibility and layout; Chromium covers actual interaction.
  for (const [method, state] of [['showPopover', 'open'], ['hidePopover', 'closed']] as const) Object.defineProperty(HTMLElement.prototype, method, {
    configurable: true, value: function(this: HTMLElement) { const event = new Event('toggle'); Object.defineProperty(event, 'newState', { value: state }); this.dispatchEvent(event) },
  })
})
afterAll(() => { Reflect.deleteProperty(HTMLElement.prototype, 'showPopover'); Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover') })
afterEach(() => { vi.useRealTimers(); document.body.replaceChildren() })
const items = [
  { value: 'cafe', label: 'Café', section: 'Drinks' },
  { value: 'tea', label: 'Tea', disabled: true, section: 'Drinks' },
  { value: 'cake', label: 'Cake', description: 'Sweet', section: 'Food' },
]
function mount(multiple = false, attrs: Record<string, string> = {}) {
  const form = document.createElement('form')
  const node = document.createElement(multiple ? 'um-multi-autocomplete' : 'um-autocomplete') as UmAutocomplete | UmMultiAutocomplete
  node.items = items
  for (const [key, value] of Object.entries({ name: 'food', label: 'Food', ...attrs })) node.setAttribute(key, value)
  form.append(node); document.body.append(form)
  return { node, form, input: node.querySelector<HTMLInputElement>('[role="combobox"]')! }
}
function key(node: HTMLElement, key: string, extra: KeyboardEventInit = {}) { node.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })) }
function type(input: HTMLInputElement, value: string) { input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })) }
function option(node: HTMLElement, value: string) { return [...node.querySelectorAll<HTMLElement>('[role="option"]')].find(item => item.dataset.optionKey === value)! }

it('scrolls virtualized options inside the actual padded viewport', () => {
  const { node, input } = mount(false, { virtualized: '', 'item-height': '40', 'max-listbox-height': '240' })
  node.items = Array.from({ length: 60 }, (_, index) => ({ value: String(index), label: `Item ${index}` }))
  const popup = node.querySelector<HTMLElement>('.autocomplete-listbox')!
  expect(popup.style.maxHeight).toBe('min(240px, 50dvb)')
  popup.style.paddingTop = '6px'
  popup.style.paddingBottom = '10px'
  Object.defineProperty(popup, 'clientHeight', { configurable: true, value: 120 })
  input.focus()
  key(input, 'End')
  expect(option(node, '59')).toBeTruthy()
  expect(popup.scrollTop).toBe(2296)
  key(input, 'Home')
  expect(option(node, '0')).toBeTruthy()
  expect(popup.scrollTop).toBe(0)
})

it('selects enabled suggestions by keyboard, names sections, and submits the key', () => {
  const { node, form, input } = mount(false, { description: 'Choose one' })
  const change = vi.fn(); node.addEventListener('um-selection-change', change)
  input.focus()
  key(input, 'ArrowDown'); key(input, 'ArrowDown')
  expect(document.getElementById(input.getAttribute('aria-activedescendant')!)?.getAttribute('data-option-key')).toBe('cake')
  key(input, 'Enter')
  expect(new FormData(form).getAll('food')).toEqual(['cake'])
  expect(input.value).toBe('Cake')
  expect(node.open).toBe(false)
  expect(document.activeElement).toBe(input)
  expect(change).toHaveBeenCalledOnce()
  expect(node.querySelector('[role="group"][aria-label="Drinks"]')).not.toBeNull()
  expect(node.querySelector('label')!.htmlFor).toBe(input.id)
  expect(input.getAttribute('aria-describedby')).toContain(node.querySelector('.autocomplete-description')!.id)
})

it('preserves focused input, queries, metadata, and single event delivery across updates and reconnects', () => {
  const { node, form, input } = mount()
  const change = vi.fn(); node.addEventListener('um-selection-change', change)
  input.focus(); type(input, 'caf')
  node.setAttribute('description', 'Updated')
  expect(node.querySelector('[role="combobox"]')).toBe(input)
  expect(document.activeElement).toBe(input)
  expect(input.value).toBe('caf')
  key(input, 'ArrowDown'); key(input, 'Enter')
  node.remove(); form.append(node)
  expect(node.querySelector('[role="combobox"]')).toBe(input)
  expect(new FormData(form).get('food')).toBe('cafe')
  input.focus(); type(input, 'cak'); key(input, 'ArrowDown'); key(input, 'Enter')
  expect(change).toHaveBeenCalledTimes(3) // select, clear previous selection by typing, select
  expect(new FormData(form).get('food')).toBe('cake')
})

it('clears native selection, validates unmatched drafts, and resets only when reset is not canceled', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const { node, form, input } = mount(false, { 'default-value': 'cafe', required: '', clearable: '' })
  type(input, 'unmatched')
  expect(new FormData(form).has('food')).toBe(false)
  expect(node.checkValidity()).toBe(false)
  expect(input.getAttribute('aria-invalid')).toBe('true')
  const cancel = (event: Event) => event.preventDefault()
  form.addEventListener('reset', cancel); form.reset()
  vi.runAllTimers()
  expect(input.value).toBe('unmatched')
  form.removeEventListener('reset', cancel); form.reset()
  vi.runAllTimers()
  expect(input.value).toBe('Café')
  expect(node.checkValidity()).toBe(true)
  node.querySelector<HTMLButtonElement>('[data-autocomplete-action="clear"]')!.click()
  expect(input.value).toBe('')
  expect(new FormData(form).has('food')).toBe(false)
  expect(node.checkValidity()).toBe(false)
})

it('keeps multiple tags selected across async result replacement and removes them by keyboard', () => {
  const { node, form, input } = mount(true)
  input.focus(); key(input, 'ArrowDown'); key(input, 'Enter')
  expect(node.open).toBe(true)
  node.items = [items[2]!]
  type(input, 'cake'); key(input, 'ArrowDown'); key(input, 'Enter')
  expect(new FormData(form).getAll('food')).toEqual(['cafe', 'cake'])
  expect(node.querySelectorAll('[data-remove-key]')).toHaveLength(2)
  key(input, 'ArrowLeft')
  const remove = document.activeElement as HTMLButtonElement
  expect(remove.getAttribute('aria-label')).toBe('Remove Cake')
  key(remove, 'Delete')
  expect(new FormData(form).getAll('food')).toEqual(['cafe'])
  expect(document.activeElement).toBe(input)
  key(input, 'Backspace')
  expect(new FormData(form).has('food')).toBe(false)
})

it('does not select during IME composition and ignores disabled or readonly gestures', () => {
  const { node, form, input } = mount(false, { value: 'cafe' })
  input.focus(); key(input, 'End'); key(input, 'Enter', { isComposing: true })
  expect(new FormData(form).get('food')).toBe('cafe')
  node.setAttribute('read-only', '')
  key(input, 'ArrowDown'); key(input, 'Enter'); option(node, 'cake').click()
  expect(new FormData(form).get('food')).toBe('cafe')
  expect(node.open).toBe(false)
  node.setAttribute('disabled', '')
  expect(new FormData(form).has('food')).toBe(false)
  expect(input.disabled).toBe(true)
})

it('recovers filtered active descendants and renders a bounded virtual window with accessible positions', () => {
  const { node, input } = mount()
  node.items = Array.from({ length: 1000 }, (_, index) => ({ value: String(index), label: `Item ${index}` }))
  input.focus(); key(input, 'End')
  expect(node.querySelectorAll('[role="option"]').length).toBeLessThan(20)
  const active = document.getElementById(input.getAttribute('aria-activedescendant')!)!
  expect(active.dataset.optionKey).toBe('999')
  expect(active.getAttribute('aria-posinset')).toBe('1000')
  expect(active.getAttribute('aria-setsize')).toBe('1000')
  type(input, 'nothing')
  expect(input.hasAttribute('aria-activedescendant')).toBe(false)
  expect(node.querySelector('.autocomplete-announcement')!.textContent).toBe('No results found')
  node.items = [{ value: 'new', label: 'nothing new' }]
  key(input, 'ArrowDown'); key(input, 'Enter')
  expect(node.selectedKeys).toEqual(['new'])
})

it('keeps defaults when imperative values are changed and handles malformed items safely', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const { node, form } = mount(true, { 'default-value': '["cafe"]' })
  node.selectedKeys = ['cake']
  expect(new FormData(form).getAll('food')).toEqual(['cake'])
  form.reset(); vi.runAllTimers()
  expect(new FormData(form).getAll('food')).toEqual(['cafe'])
  node.setAttribute('items', '{"invalid":true}')
  expect(node.querySelectorAll('[role="option"]')).toHaveLength(0)
  expect(new FormData(form).getAll('food')).toEqual(['cafe'])
})

it('keeps imperative selection order in FormData and renders custom content without changing option names', () => {
  const { node, form } = mount(true)
  node.selectedKeys = ['cafe', 'cake']
  node.selectedKeys = ['cake', 'cafe']
  expect(new FormData(form).getAll('food')).toEqual(['cake', 'cafe'])
  node.renderItem = item => { const strong = document.createElement('strong'); strong.textContent = `${item.label} details`; return strong }
  node.renderTag = item => { const text = document.createElement('em'); text.textContent = item.label; return text }
  expect(option(node, 'cafe').getAttribute('aria-label')).toBe('Café')
  expect(option(node, 'cafe').querySelector('strong')!.textContent).toBe('Café details')
  expect(node.querySelector('.autocomplete-tag em')!.textContent).toBe('Cake')
})

it('exposes the current native form values and validity inside selection callbacks', () => {
  const { node, form, input } = mount(true, { 'default-value': '["cafe"]', required: '', clearable: '' })
  const values: FormDataEntryValue[][] = []
  const valid: boolean[] = []
  node.addEventListener('um-selection-change', () => {
    values.push(new FormData(form).getAll('food'))
    valid.push(input.validity.valid)
  })
  option(node, 'cake').click()
  node.querySelector<HTMLButtonElement>('[data-remove-key="cafe"]')!.click()
  node.querySelector<HTMLButtonElement>('[data-autocomplete-action="clear"]')!.click()
  expect(values).toEqual([['cafe', 'cake'], ['cake'], []])
  expect(valid).toEqual([true, true, false])
})

it('synchronizes single selection, cleared drafts, and custom text before change events', () => {
  const { node, form, input } = mount(false, { required: '', clearable: '' })
  const values: unknown[] = []
  const record = () => values.push([new FormData(form).getAll('food'), input.value, input.validity.valid])
  node.addEventListener('um-selection-change', record)
  node.addEventListener('um-input-change', record)
  option(node, 'cafe').click()
  expect(values).toEqual([[['cafe'], 'Café', true], [['cafe'], 'Café', true]])
  values.length = 0
  type(input, 'unfinished')
  expect(values).toEqual([[[], 'unfinished', false], [[], 'unfinished', false]])
  node.setAttribute('allows-custom-value', '')
  values.length = 0
  type(input, 'Custom food')
  expect(values).toEqual([[['Custom food'], 'Custom food', true]])
})

it('can request native submission immediately after choosing a required option', () => {
  const { node, form, input } = mount(false, { required: '', clearable: '' })
  const submitted: FormDataEntryValue[][] = []
  form.addEventListener('submit', event => { event.preventDefault(); submitted.push(new FormData(form).getAll('food')) })
  node.addEventListener('um-selection-change', () => form.requestSubmit())
  option(node, 'cafe').click()
  expect(submitted).toEqual([['cafe']])
  node.querySelector<HTMLButtonElement>('[data-autocomplete-action="clear"]')!.click()
  expect(submitted).toEqual([['cafe']])
  expect(input.getAttribute('aria-invalid')).toBe('true')
})

it('uses owner changes made inside a callback and reconnects without duplicate subscriptions', () => {
  const { node, form } = mount(true)
  node.remove(); form.append(node)
  const values: FormDataEntryValue[][] = []
  node.addEventListener('um-selection-change', () => {
    values.push(new FormData(form).getAll('food'))
    node.selectedKeys = ['cake']
    values.push(new FormData(form).getAll('food'))
    node.items = []
  })
  option(node, 'cafe').click()
  expect(values).toEqual([['cafe'], ['cake']])
  expect(new FormData(form).getAll('food')).toEqual(['cake'])
  expect(node.querySelector('[data-remove-key="cake"]')?.getAttribute('aria-label')).toBe('Remove Cake')
})
