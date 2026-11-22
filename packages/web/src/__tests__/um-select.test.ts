import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import { UmSelect } from '../elements/um-select.js'

const options = [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta', disabled: true }, { value: 'c', label: 'Gamma' }]
beforeAll(() => { if (!customElements.get('um-select')) customElements.define('um-select', UmSelect) })
afterEach(() => document.body.replaceChildren())
function mount(attrs: Record<string, string> = {}) {
  const form = document.createElement('form'), element = document.createElement('um-select') as UmSelect
  element.setAttribute('options', JSON.stringify(options))
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value)
  form.append(element); document.body.append(form)
  return { element, form, select: element.querySelector('select')! }
}
function choose(select: HTMLSelectElement, value: string) {
  select.value = value; select.dispatchEvent(new Event('change', { bubbles: true }))
}
it('renders a labelled native select, with actual disabled options and helpers', () => {
  const { element, select } = mount({ label: 'Choice', description: 'Choose one', required: '' })
  expect(element.querySelector('label')!.htmlFor).toBe(select.id)
  expect(select.options[2]!.disabled).toBe(true)
  expect(select.required).toBe(true)
  expect(element.querySelector('[role="combobox"]')).toBeNull()
  expect(document.getElementById(select.getAttribute('aria-describedby')!)!.textContent).toBe('Choose one')
})
it('keeps external labels and instructions on the native field as validation changes', () => {
  const { element, select } = mount({
    placeholder: 'Pick an option',
    description: 'Choose one',
    'aria-label': 'Delivery choice',
    'aria-labelledby': 'delivery-label',
    'aria-describedby': 'delivery-help delivery-help',
  })
  const helper = element.querySelector('.select-helper')!
  expect(select.getAttribute('aria-label')).toBe('Delivery choice')
  expect(select.getAttribute('aria-labelledby')).toBe('delivery-label')
  expect(select.getAttribute('aria-describedby')).toBe(`${helper.id} delivery-help`)

  select.focus()
  element.setAttribute('error-message', 'Choose a supported option')
  expect(helper.textContent).toBe('Choose a supported option')
  expect(select.getAttribute('aria-invalid')).toBe('true')
  expect(select.getAttribute('aria-describedby')).toBe(`${helper.id} delivery-help`)
  expect(document.activeElement).toBe(select)

  element.removeAttribute('aria-label')
  element.removeAttribute('aria-labelledby')
  element.removeAttribute('aria-describedby')
  element.removeAttribute('error-message')
  expect(select.getAttribute('aria-label')).toBe('Pick an option')
  expect(select.hasAttribute('aria-labelledby')).toBe(false)
  expect(select.getAttribute('aria-describedby')).toBe(helper.id)
  expect(helper.textContent).toBe('Choose one')
})
it('updates native form values before dispatching the existing selection event', () => {
  const { element, select, form } = mount({ name: 'choice' })
  const change = vi.fn((event: Event) => {
    expect((event as CustomEvent).detail).toEqual({ value: 'c', label: 'Gamma' })
    expect(new FormData(form).get('choice')).toBe('c')
  })
  element.addEventListener('um-selection-change', change)
  choose(select, 'c'); expect(change).toHaveBeenCalledOnce()
  choose(select, 'b'); expect(change).toHaveBeenCalledOnce(); expect(select.value).toBe('c')
})
it('preserves the field and selection through live attributes, options, and reconnection', () => {
  const { element, select, form } = mount({ value: 'a', name: 'choice' })
  select.focus(); element.setAttribute('color', 'success'); expect(document.activeElement).toBe(select)
  element.setAttribute('options', JSON.stringify([{ value: 'a', label: 'Updated Alpha' }, options[2]]))
  expect(select.selectedOptions[0]!.label).toBe('Updated Alpha')
  element.setAttribute('value', 'c'); expect(select.value).toBe('c')
  const change = vi.fn(); element.addEventListener('um-selection-change', change)
  element.remove(); form.append(element); choose(select, 'a'); expect(change).toHaveBeenCalledOnce()
  expect(element.querySelector('select')).toBe(select)
})
it('supports clear, required validation, disabled submission, and cancelled resets', async () => {
  const { element, select, form } = mount({ value: 'a', name: 'choice', required: '', clearable: '' })
  const button = element.querySelector<HTMLButtonElement>('.select-clear-btn')!
  expect(button.type).toBe('button'); button.click(); expect(select.value).toBe('')
  expect(form.checkValidity()).toBe(false); expect(document.activeElement).toBe(select)
  form.reset(); await Promise.resolve(); expect(select.value).toBe('a')
  choose(select, 'c'); form.addEventListener('reset', event => event.preventDefault(), { once: true })
  form.reset(); await Promise.resolve(); expect(select.value).toBe('c')
  element.setAttribute('disabled', ''); expect(select.disabled).toBe(true)
  expect(new FormData(form).has('choice')).toBe(false); expect(button.hidden).toBe(true)
})
it('handles invalid options input without throwing', () => {
  const { element, select } = mount()
  for (const input of ['null', '{}', '[null,1,{}]', 'invalid']) {
    element.setAttribute('options', input); expect(select.options).toHaveLength(1)
  }
})
