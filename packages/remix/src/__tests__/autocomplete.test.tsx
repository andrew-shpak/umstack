import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { Autocomplete } from '../autocomplete.js'
import { MultiAutocomplete } from '../multi-autocomplete.js'

let root: ReturnType<typeof createRoot>
beforeAll(() => {
  for (const [method, state] of [['showPopover', 'open'], ['hidePopover', 'closed']] as const) Object.defineProperty(HTMLElement.prototype, method, {
    configurable: true, value: function(this: HTMLElement) { const event = new Event('toggle'); Object.defineProperty(event, 'newState', { value: state }); this.dispatchEvent(event) },
  })
})
afterAll(() => { Reflect.deleteProperty(HTMLElement.prototype, 'showPopover'); Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover') })
afterEach(() => { root?.dispose(); vi.useRealTimers(); document.body.replaceChildren() })
const items = [{ value: 'a', label: 'Apple', section: 'Fruit' }, { value: 'b', label: 'Banana', disabled: true, section: 'Fruit' }, { value: 'c', label: 'Café', section: 'Drinks' }]
function mount(node: RemixNode) {
  const container = document.createElement('div'); document.body.append(container)
  root = createRoot(container); root.render(node); root.flush()
  return { container, input: container.querySelector<HTMLInputElement>('[role="combobox"]')! }
}
function key(input: HTMLElement, key: string) { input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); root.flush() }
function type(input: HTMLInputElement, value: string) { input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); root.flush() }

it('caps configured popup height to the viewport without changing virtual row sizes', () => {
  const { container } = mount(<Autocomplete items={items} maxListboxHeight={600} itemHeight={40} virtualized />)
  const popup = container.querySelector<HTMLElement>('.autocomplete-listbox')!
  expect(popup.style.maxHeight).toBe('min(600px, 50dvb)')
  expect(popup.style.getPropertyValue('--autocomplete-item-height')).toBe('40px')
  root.render(<Autocomplete items={items} maxListboxHeight={180} itemHeight={40} virtualized />)
  root.flush()
  expect(popup.style.maxHeight).toBe('min(180px, 50dvb)')
})

it('uses live items and callbacks, keeps the input focused, and submits selected keys', () => {
  const old = vi.fn(), current = vi.fn()
  const { container, input } = mount(<form><Autocomplete items={items} label="Food" name="food" onSelectionChange={old} /></form>)
  root.render(<form><Autocomplete items={items} label="Food" name="food" onSelectionChange={current} /></form>); root.flush()
  input.focus(); key(input, 'ArrowDown'); key(input, 'ArrowDown'); key(input, 'Enter')
  expect(input.value).toBe('Café')
  expect(current).toHaveBeenCalledExactlyOnceWith('c', 'Café')
  expect(old).not.toHaveBeenCalled()
  expect(container.querySelector('[role="combobox"]')).toBe(input)
  expect(document.activeElement).toBe(input)
  expect(new FormData(container.querySelector('form')!).getAll('food')).toEqual(['c'])
  expect(container.querySelector('label')!.htmlFor).toBe(input.id)
})

it('keeps controlled selection and input values until the parent accepts changes', () => {
  const change = vi.fn(), query = vi.fn()
  const { container, input } = mount(<Autocomplete label="Food" items={items} value="a" inputValue="Apple" onSelectionChange={change} onInputChange={query} />)
  input.focus(); key(input, 'End'); key(input, 'Enter')
  expect(change).toHaveBeenCalledWith('c', 'Café')
  expect(input.value).toBe('Apple')
  root.render(<Autocomplete label="Food" items={items} value="c" inputValue="Café" onSelectionChange={change} />); root.flush()
  expect(input.value).toBe('Café')
  expect(container.querySelector<HTMLInputElement>('input[type=hidden]')!.value).toBe('c')
})

it('renders and removes multiple tags, preserving selected metadata through async results', () => {
  const change = vi.fn()
  const { container, input } = mount(<form><MultiAutocomplete label="Food" items={items} name="food" onSelectionChange={change} /></form>)
  input.focus(); key(input, 'ArrowDown'); key(input, 'Enter')
  root.render(<form><MultiAutocomplete label="Food" items={[items[2]!]} name="food" onSelectionChange={change} /></form>); root.flush()
  type(input, 'cafe'); key(input, 'ArrowDown'); key(input, 'Enter')
  const form = container.querySelector('form')!
  expect(new FormData(form).getAll('food')).toEqual(['a', 'c'])
  key(input, 'ArrowLeft')
  expect(document.activeElement?.getAttribute('aria-label')).toBe('Remove Café')
  key(document.activeElement as HTMLElement, 'Delete')
  expect(new FormData(form).getAll('food')).toEqual(['a'])
  expect(document.activeElement).toBe(input)
  expect(change).toHaveBeenLastCalledWith(['a'])
})

it('validates required selection, respects reset defaults, and omits disabled fields', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const change = vi.fn()
  const { container, input } = mount(<form><MultiAutocomplete label="Food" items={items} name="food" defaultValue={['a']} required setup={{ clearable: true }} onSelectionChange={change} /></form>)
  const form = container.querySelector('form')!
  container.querySelector<HTMLButtonElement>('[data-autocomplete-action="clear"]')!.click(); root.flush()
  expect(form.checkValidity()).toBe(false); root.flush()
  expect(input.getAttribute('aria-invalid')).toBe('true')
  form.reset(); vi.runAllTimers(); root.flush()
  expect(new FormData(form).getAll('food')).toEqual(['a'])
  expect(form.checkValidity()).toBe(true)
  expect(change).toHaveBeenCalledOnce()
  root.render(<form><MultiAutocomplete items={items} name="food" value={['a']} disabled /></form>); root.flush()
  expect(input.disabled).toBe(true)
  expect(new FormData(form).has('food')).toBe(false)
})

it('renders custom options and tags without changing accessible item names', () => {
  const { container } = mount(<MultiAutocomplete items={items} defaultValue={['a']} renderItem={item => <strong>{item.label} details</strong>} renderTag={item => <em>{item.label}</em>} />)
  expect(container.querySelector('[role="option"]')!.getAttribute('aria-label')).toBe('Apple')
  expect(container.querySelector('[role="option"] strong')!.textContent).toBe('Apple details')
  expect(container.querySelector('.autocomplete-tag em')!.textContent).toBe('Apple')
})

it('honors controlled open state and recovers the active descendant after options are replaced', () => {
  const open = vi.fn()
  const { container, input } = mount(<Autocomplete items={items} open={false} onOpenChange={open} />)
  input.focus(); root.flush()
  expect(open).toHaveBeenCalledWith(true)
  expect(input.getAttribute('aria-expanded')).toBe('false')
  root.render(<Autocomplete items={items} open onOpenChange={open} />); root.flush()
  key(input, 'End')
  root.render(<Autocomplete items={[items[0]!]} open onOpenChange={open} />); root.flush()
  const active = document.getElementById(input.getAttribute('aria-activedescendant')!)!
  expect(active.dataset.optionKey).toBe('a')
  expect(container.querySelectorAll('[role="option"]')).toHaveLength(1)
})

it('updates native values and validation before selection callbacks without a render flush', () => {
  const values: unknown[] = []
  const record = () => values.push([new FormData(form).getAll('food'), input.value, input.validity.valid])
  const { container, input } = mount(<form><MultiAutocomplete items={items} name="food" defaultValue={['a']} required setup={{ clearable: true }} onSelectionChange={record} /></form>)
  const form = container.querySelector('form')!
  container.querySelector<HTMLElement>('[data-option-key="c"]')!.click()
  expect(values).toEqual([[['a', 'c'], '', true]])
  root.flush()
  container.querySelector<HTMLButtonElement>('[data-remove-key="a"]')!.click()
  root.flush()
  container.querySelector<HTMLButtonElement>('[data-autocomplete-action="clear"]')!.click()
  expect(values).toEqual([[['a', 'c'], '', true], [['c'], '', true], [[], '', false]])
})

it('allows immediate submission of a newly selected required option', () => {
  const submitted: FormDataEntryValue[][] = []
  const { container, input } = mount(<form><Autocomplete items={items} name="food" required setup={{ clearable: true }} onSelectionChange={() => form.requestSubmit()} /></form>)
  const form = container.querySelector('form')!
  form.addEventListener('submit', event => { event.preventDefault(); submitted.push(new FormData(form).getAll('food')) })
  container.querySelector<HTMLElement>('[data-option-key="c"]')!.click()
  expect(submitted).toEqual([['c']])
  expect(input.value).toBe('Café')
  root.flush()
  container.querySelector<HTMLButtonElement>('[data-autocomplete-action="clear"]')!.click()
  expect(submitted).toEqual([['c']])
  root.flush()
  expect(input.getAttribute('aria-invalid')).toBe('true')
})

it('retains controlled native values when an owner rejects a selection request', () => {
  const values: unknown[] = []
  const { container, input } = mount(<form><Autocomplete items={items} name="food" value="a" inputValue="Apple" onSelectionChange={() => values.push([new FormData(form).getAll('food'), input.value])} /></form>)
  const form = container.querySelector('form')!
  container.querySelector<HTMLElement>('[data-option-key="c"]')!.click()
  expect(values).toEqual([[['a'], 'Apple']])
  root.flush()
  expect(new FormData(form).getAll('food')).toEqual(['a'])
})

it('exposes the current custom draft to input callbacks', () => {
  const values: unknown[] = []
  const { container, input } = mount(<form><Autocomplete items={items} name="food" allowsCustomValue required onInputChange={() => values.push([new FormData(form).getAll('food'), input.validity.valid])} /></form>)
  const form = container.querySelector('form')!
  type(input, 'Custom food')
  type(input, '')
  expect(values).toEqual([[['Custom food'], true], [[], false]])
})
