import { describe, it, expect, beforeAll } from 'vitest'
import { UmAutocomplete } from '../elements/um-autocomplete.js'

const ITEMS = JSON.stringify([
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry', disabled: true },
  { value: 'date', label: 'Date', description: 'A sweet fruit' },
])

beforeAll(() => {
  if (!customElements.get('um-autocomplete')) {
    customElements.define('um-autocomplete', UmAutocomplete)
  }
})

function createAutocomplete(attrs: Record<string, string> = {}): UmAutocomplete {
  const el = document.createElement('um-autocomplete') as UmAutocomplete
  el.setAttribute('items', ITEMS)
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, val)
  }
  document.body.appendChild(el)
  return el
}

describe('UmAutocomplete', () => {
  it('renders wrapper with autocomplete-wrapper class', () => {
    const el = createAutocomplete()
    const wrapper = el.querySelector('.autocomplete-wrapper')
    expect(wrapper).toBeTruthy()
    el.remove()
  })

  it('renders combobox input with role', () => {
    const el = createAutocomplete()
    const input = el.querySelector('.autocomplete-input') as HTMLInputElement
    expect(input).toBeTruthy()
    expect(input.getAttribute('role')).toBe('combobox')
    expect(input.getAttribute('aria-haspopup')).toBe('listbox')
    expect(input.getAttribute('aria-expanded')).toBe('false')
    expect(input.getAttribute('aria-autocomplete')).toBe('list')
    el.remove()
  })

  it('renders listbox with items', () => {
    const el = createAutocomplete()
    const listbox = el.querySelector('[role="listbox"]') as HTMLElement
    expect(listbox).toBeTruthy()
    const items = listbox.querySelectorAll('.autocomplete-item')
    expect(items.length).toBe(4)
    el.remove()
  })

  it('sets disabled item data attribute', () => {
    const el = createAutocomplete()
    const listbox = el.querySelector('[role="listbox"]') as HTMLElement
    const items = listbox.querySelectorAll('.autocomplete-item')
    expect((items[2] as HTMLElement).dataset.disabled).toBe('true')
    el.remove()
  })

  it('renders label when provided', () => {
    const el = createAutocomplete({ label: 'Fruit' })
    const label = el.querySelector('.autocomplete-label') as HTMLElement
    expect(label).toBeTruthy()
    expect(label.textContent).toBe('Fruit')
    el.remove()
  })

  it('renders placeholder on input', () => {
    const el = createAutocomplete({ placeholder: 'Search fruits' })
    const input = el.querySelector('.autocomplete-input') as HTMLInputElement
    expect(input.placeholder).toBe('Search fruits')
    el.remove()
  })

  it('sets variant data attribute', () => {
    const el = createAutocomplete({ variant: 'bordered' })
    const wrapper = el.querySelector('.autocomplete-wrapper') as HTMLElement
    expect(wrapper.dataset.variant).toBe('bordered')
    el.remove()
  })

  it('sets color data attribute', () => {
    const el = createAutocomplete({ color: 'primary' })
    const wrapper = el.querySelector('.autocomplete-wrapper') as HTMLElement
    expect(wrapper.dataset.color).toBe('primary')
    el.remove()
  })

  it('sets size data attribute', () => {
    const el = createAutocomplete({ size: 'lg' })
    const wrapper = el.querySelector('.autocomplete-wrapper') as HTMLElement
    expect(wrapper.dataset.size).toBe('lg')
    el.remove()
  })

  it('sets disabled state', () => {
    const el = createAutocomplete({ disabled: '' })
    const wrapper = el.querySelector('.autocomplete-wrapper') as HTMLElement
    expect(wrapper.dataset.disabled).toBe('true')
    const input = el.querySelector('.autocomplete-input') as HTMLInputElement
    expect(input.disabled).toBe(true)
    el.remove()
  })

  it('sets required state', () => {
    const el = createAutocomplete({ required: '' })
    const wrapper = el.querySelector('.autocomplete-wrapper') as HTMLElement
    expect(wrapper.dataset.required).toBe('true')
    el.remove()
  })

  it('sets invalid state with error message', () => {
    const el = createAutocomplete({ 'error-message': 'Required field' })
    const wrapper = el.querySelector('.autocomplete-wrapper') as HTMLElement
    expect(wrapper.dataset.invalid).toBe('true')
    const input = el.querySelector('.autocomplete-input') as HTMLInputElement
    expect(input.getAttribute('aria-invalid')).toBe('true')
    const error = el.querySelector('.autocomplete-error') as HTMLElement
    expect(error.textContent).toBe('Required field')
    el.remove()
  })

  it('renders description helper text', () => {
    const el = createAutocomplete({ description: 'Choose your favorite' })
    const desc = el.querySelector('.autocomplete-description') as HTMLElement
    expect(desc).toBeTruthy()
    expect(desc.textContent).toBe('Choose your favorite')
    el.remove()
  })

  it('names the selected value and leaves the search text out of form submission', () => {
    const el = createAutocomplete({ name: 'fruit', value: 'apple' })
    const input = el.querySelector('.autocomplete-input') as HTMLInputElement
    expect(input).toBeTruthy()
    expect(input.name).toBe('')
    expect(el.querySelector<HTMLInputElement>('input[type=hidden]')!.name).toBe('fruit')
    expect(el.querySelector<HTMLInputElement>('input[type=hidden]')!.value).toBe('apple')
    el.remove()
  })

  it('renders clear button when clearable', () => {
    const el = createAutocomplete({ clearable: '' })
    const clearBtn = el.querySelector('.autocomplete-clear-btn') as HTMLElement
    expect(clearBtn).toBeTruthy()
    expect(clearBtn.getAttribute('aria-label')).toBe('Clear input')
    el.remove()
  })

  it('renders an accessible selector button', () => {
    const el = createAutocomplete()
    const icon = el.querySelector('.autocomplete-icon') as HTMLElement
    expect(icon).toBeTruthy()
    expect(icon.tagName).toBe('BUTTON')
    expect(icon.getAttribute('aria-label')).toBe('Show suggestions')
    el.remove()
  })

  it('handles inside label placement', () => {
    const el = createAutocomplete({ label: 'Fruit', 'label-placement': 'inside' })
    const wrapper = el.querySelector('.autocomplete-wrapper') as HTMLElement
    expect(wrapper.dataset.labelPlacement).toBe('inside')
    const inputWrapper = el.querySelector('.autocomplete-input-wrapper') as HTMLElement
    const label = inputWrapper.querySelector('.autocomplete-label') as HTMLElement
    expect(label).toBeTruthy()
    el.remove()
  })

  it('sets radius data attribute', () => {
    const el = createAutocomplete({ radius: 'full' })
    const wrapper = el.querySelector('.autocomplete-wrapper') as HTMLElement
    expect(wrapper.dataset.radius).toBe('full')
    el.remove()
  })

  it('links input and listbox with aria-controls', () => {
    const el = createAutocomplete()
    const input = el.querySelector('.autocomplete-input') as HTMLInputElement
    const listbox = el.querySelector('[role="listbox"]') as HTMLElement
    expect(input.getAttribute('aria-controls')).toBe(listbox.id)
    el.remove()
  })

  it('renders item description when provided', () => {
    const el = createAutocomplete()
    const descriptions = el.querySelectorAll('.autocomplete-item-description')
    expect(descriptions.length).toBe(1)
    expect(descriptions[0].textContent).toBe('A sweet fruit')
    el.remove()
  })

  it('hides chevron icon when read-only', () => {
    const el = createAutocomplete({ 'read-only': '' })
    const icon = el.querySelector('.autocomplete-icon')
    expect((icon as HTMLButtonElement).hidden).toBe(true)
    el.remove()
  })
})
