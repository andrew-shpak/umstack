import { describe, it, expect, beforeAll } from 'vitest'
import { UmSelect } from '../elements/um-select.js'

const OPTIONS = JSON.stringify([
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry', disabled: true },
])

beforeAll(() => {
  if (!customElements.get('um-select')) {
    customElements.define('um-select', UmSelect)
  }
})

function createSelect(attrs: Record<string, string> = {}): UmSelect {
  const el = document.createElement('um-select') as UmSelect
  el.setAttribute('options', OPTIONS)
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, val)
  }
  document.body.appendChild(el)
  return el
}

describe('UmSelect', () => {
  it('renders wrapper with select-wrapper class', () => {
    const el = createSelect()
    const wrapper = el.querySelector('.select-wrapper')
    expect(wrapper).toBeTruthy()
    el.remove()
  })

  it('renders combobox trigger with role', () => {
    const el = createSelect()
    const field = el.querySelector('.select-field-wrapper') as HTMLElement
    expect(field).toBeTruthy()
    expect(field.getAttribute('role')).toBe('combobox')
    expect(field.getAttribute('aria-haspopup')).toBe('listbox')
    expect(field.getAttribute('aria-expanded')).toBe('false')
    el.remove()
  })

  it('renders listbox with options', () => {
    const el = createSelect()
    const listbox = el.querySelector('[role="listbox"]') as HTMLElement
    expect(listbox).toBeTruthy()
    const options = listbox.querySelectorAll('.select-option')
    expect(options.length).toBe(3)
    expect(options[0].textContent).toBe('Apple')
    expect(options[1].textContent).toBe('Banana')
    expect(options[2].textContent).toBe('Cherry')
    el.remove()
  })

  it('sets disabled option data attribute', () => {
    const el = createSelect()
    const listbox = el.querySelector('[role="listbox"]') as HTMLElement
    const options = listbox.querySelectorAll('.select-option')
    expect((options[2] as HTMLElement).dataset.disabled).toBe('true')
    el.remove()
  })

  it('renders label when provided', () => {
    const el = createSelect({ label: 'Fruit' })
    const label = el.querySelector('.select-label') as HTMLElement
    expect(label).toBeTruthy()
    expect(label.textContent).toBe('Fruit')
    el.remove()
  })

  it('renders placeholder when no value', () => {
    const el = createSelect({ placeholder: 'Pick one' })
    const value = el.querySelector('.select-value') as HTMLElement
    expect(value.textContent).toBe('Pick one')
    expect(value.classList.contains('select-placeholder')).toBe(true)
    el.remove()
  })

  it('sets variant data attribute', () => {
    const el = createSelect({ variant: 'bordered' })
    const wrapper = el.querySelector('.select-wrapper') as HTMLElement
    expect(wrapper.dataset.variant).toBe('bordered')
    el.remove()
  })

  it('sets color data attribute', () => {
    const el = createSelect({ color: 'primary' })
    const wrapper = el.querySelector('.select-wrapper') as HTMLElement
    expect(wrapper.dataset.color).toBe('primary')
    el.remove()
  })

  it('sets size data attribute', () => {
    const el = createSelect({ size: 'lg' })
    const wrapper = el.querySelector('.select-wrapper') as HTMLElement
    expect(wrapper.dataset.size).toBe('lg')
    el.remove()
  })

  it('sets disabled state', () => {
    const el = createSelect({ disabled: '' })
    const wrapper = el.querySelector('.select-wrapper') as HTMLElement
    expect(wrapper.dataset.disabled).toBe('true')
    const field = el.querySelector('.select-field-wrapper') as HTMLElement
    expect(field.tabIndex).toBe(-1)
    el.remove()
  })

  it('sets required state', () => {
    const el = createSelect({ required: '' })
    const wrapper = el.querySelector('.select-wrapper') as HTMLElement
    expect(wrapper.dataset.required).toBe('true')
    el.remove()
  })

  it('sets invalid state with error message', () => {
    const el = createSelect({ 'error-message': 'Required field' })
    const wrapper = el.querySelector('.select-wrapper') as HTMLElement
    expect(wrapper.dataset.invalid).toBe('true')
    const field = el.querySelector('.select-field-wrapper') as HTMLElement
    expect(field.getAttribute('aria-invalid')).toBe('true')
    const error = el.querySelector('.select-error') as HTMLElement
    expect(error.textContent).toBe('Required field')
    el.remove()
  })

  it('renders description helper text', () => {
    const el = createSelect({ description: 'Choose your favorite' })
    const desc = el.querySelector('.select-description') as HTMLElement
    expect(desc).toBeTruthy()
    expect(desc.textContent).toBe('Choose your favorite')
    el.remove()
  })

  it('renders hidden input with name', () => {
    const el = createSelect({ name: 'fruit' })
    const hidden = el.querySelector('input[type="hidden"]') as HTMLInputElement
    expect(hidden).toBeTruthy()
    expect(hidden.name).toBe('fruit')
    el.remove()
  })

  it('initializes with value attribute', () => {
    const el = createSelect({ value: 'banana' })
    const value = el.querySelector('.select-value') as HTMLElement
    expect(value.textContent).toBe('Banana')
    expect(value.classList.contains('select-placeholder')).toBe(false)
    const wrapper = el.querySelector('.select-wrapper') as HTMLElement
    expect(wrapper.dataset.hasValue).toBe('true')
    el.remove()
  })

  it('renders clear button when clearable', () => {
    const el = createSelect({ clearable: '', value: 'apple' })
    const clearBtn = el.querySelector('.select-clear-btn') as HTMLElement
    expect(clearBtn).toBeTruthy()
    expect(clearBtn.getAttribute('aria-label')).toBe('Clear selection')
    el.remove()
  })

  it('renders chevron icon', () => {
    const el = createSelect()
    const icon = el.querySelector('.select-icon') as HTMLElement
    expect(icon).toBeTruthy()
    expect(icon.querySelector('svg')).toBeTruthy()
    el.remove()
  })

  it('handles inside label placement', () => {
    const el = createSelect({ label: 'Fruit', 'label-placement': 'inside' })
    const wrapper = el.querySelector('.select-wrapper') as HTMLElement
    expect(wrapper.dataset.labelPlacement).toBe('inside')
    const fieldWrapper = el.querySelector('.select-field-wrapper') as HTMLElement
    const label = fieldWrapper.querySelector('.select-label') as HTMLElement
    expect(label).toBeTruthy()
    el.remove()
  })

  it('sets radius data attribute', () => {
    const el = createSelect({ radius: 'full' })
    const wrapper = el.querySelector('.select-wrapper') as HTMLElement
    expect(wrapper.dataset.radius).toBe('full')
    el.remove()
  })

  it('links field and listbox with aria-controls', () => {
    const el = createSelect()
    const field = el.querySelector('.select-field-wrapper') as HTMLElement
    const listbox = el.querySelector('[role="listbox"]') as HTMLElement
    expect(field.getAttribute('aria-controls')).toBe(listbox.id)
    el.remove()
  })
})
