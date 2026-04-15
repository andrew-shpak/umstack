import { describe, it, expect, beforeAll } from 'vitest'
import { UmDatePicker } from '../elements/um-date-picker.js'

beforeAll(() => {
  if (!customElements.get('um-date-picker')) {
    customElements.define('um-date-picker', UmDatePicker)
  }
})

function createDatePicker(attrs: Record<string, string> = {}): UmDatePicker {
  const el = document.createElement('um-date-picker') as UmDatePicker
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, val)
  }
  document.body.appendChild(el)
  return el
}

describe('UmDatePicker', () => {
  it('renders wrapper with date-picker-wrapper class', () => {
    const el = createDatePicker()
    const wrapper = el.querySelector('.date-picker-wrapper')
    expect(wrapper).toBeTruthy()
    el.remove()
  })

  it('renders display input', () => {
    const el = createDatePicker()
    const input = el.querySelector('.date-picker-input') as HTMLInputElement
    expect(input).toBeTruthy()
    expect(input.type).toBe('text')
    expect(input.readOnly).toBe(true)
    el.remove()
  })

  it('renders hidden input for form submission', () => {
    const el = createDatePicker({ name: 'date' })
    const hidden = el.querySelector('input[type="hidden"]') as HTMLInputElement
    expect(hidden).toBeTruthy()
    expect(hidden.name).toBe('date')
    el.remove()
  })

  it('renders label when provided', () => {
    const el = createDatePicker({ label: 'Birth Date' })
    const label = el.querySelector('.date-picker-label') as HTMLElement
    expect(label).toBeTruthy()
    expect(label.textContent).toBe('Birth Date')
    el.remove()
  })

  it('renders placeholder', () => {
    const el = createDatePicker({ placeholder: 'Select date' })
    const input = el.querySelector('.date-picker-input') as HTMLInputElement
    expect(input.placeholder).toBe('Select date')
    el.remove()
  })

  it('sets default placeholder to YYYY-MM-DD', () => {
    const el = createDatePicker()
    const input = el.querySelector('.date-picker-input') as HTMLInputElement
    expect(input.placeholder).toBe('YYYY-MM-DD')
    el.remove()
  })

  it('sets variant data attribute', () => {
    const el = createDatePicker({ variant: 'bordered' })
    const wrapper = el.querySelector('.date-picker-wrapper') as HTMLElement
    expect(wrapper.dataset.variant).toBe('bordered')
    el.remove()
  })

  it('sets color data attribute', () => {
    const el = createDatePicker({ color: 'primary' })
    const wrapper = el.querySelector('.date-picker-wrapper') as HTMLElement
    expect(wrapper.dataset.color).toBe('primary')
    el.remove()
  })

  it('sets size data attribute', () => {
    const el = createDatePicker({ size: 'lg' })
    const wrapper = el.querySelector('.date-picker-wrapper') as HTMLElement
    expect(wrapper.dataset.size).toBe('lg')
    el.remove()
  })

  it('sets radius data attribute', () => {
    const el = createDatePicker({ radius: 'full' })
    const wrapper = el.querySelector('.date-picker-wrapper') as HTMLElement
    expect(wrapper.dataset.radius).toBe('full')
    el.remove()
  })

  it('sets disabled state', () => {
    const el = createDatePicker({ disabled: '' })
    const wrapper = el.querySelector('.date-picker-wrapper') as HTMLElement
    expect(wrapper.dataset.disabled).toBe('true')
    const input = el.querySelector('.date-picker-input') as HTMLInputElement
    expect(input.disabled).toBe(true)
    el.remove()
  })

  it('sets required state', () => {
    const el = createDatePicker({ required: '' })
    const wrapper = el.querySelector('.date-picker-wrapper') as HTMLElement
    expect(wrapper.dataset.required).toBe('true')
    el.remove()
  })

  it('sets invalid state with error message', () => {
    const el = createDatePicker({ 'error-message': 'Date is required' })
    const wrapper = el.querySelector('.date-picker-wrapper') as HTMLElement
    expect(wrapper.dataset.invalid).toBe('true')
    const input = el.querySelector('.date-picker-input') as HTMLInputElement
    expect(input.getAttribute('aria-invalid')).toBe('true')
    const error = el.querySelector('.date-picker-error') as HTMLElement
    expect(error.textContent).toBe('Date is required')
    el.remove()
  })

  it('renders description helper text', () => {
    const el = createDatePicker({ description: 'Pick a date' })
    const desc = el.querySelector('.date-picker-description') as HTMLElement
    expect(desc).toBeTruthy()
    expect(desc.textContent).toBe('Pick a date')
    el.remove()
  })

  it('initializes with value attribute', () => {
    const el = createDatePicker({ value: '2024-06-15' })
    const input = el.querySelector('.date-picker-input') as HTMLInputElement
    expect(input.value).toBe('2024-06-15')
    const wrapper = el.querySelector('.date-picker-wrapper') as HTMLElement
    expect(wrapper.dataset.hasValue).toBe('true')
    el.remove()
  })

  it('initializes with default-value attribute', () => {
    const el = createDatePicker({ 'default-value': '2024-03-01' })
    const input = el.querySelector('.date-picker-input') as HTMLInputElement
    expect(input.value).toBe('2024-03-01')
    el.remove()
  })

  it('renders calendar icon button', () => {
    const el = createDatePicker()
    const selectorBtn = el.querySelector('.date-picker-selector-button') as HTMLElement
    expect(selectorBtn).toBeTruthy()
    expect(selectorBtn.getAttribute('aria-label')).toBe('Open calendar')
    expect(selectorBtn.querySelector('svg')).toBeTruthy()
    el.remove()
  })

  it('renders clear button when clearable', () => {
    const el = createDatePicker({ clearable: '', value: '2024-01-01' })
    const clearBtn = el.querySelector('.date-picker-clear-btn') as HTMLElement
    expect(clearBtn).toBeTruthy()
    expect(clearBtn.getAttribute('aria-label')).toBe('Clear date')
    el.remove()
  })

  it('renders popover element', () => {
    const el = createDatePicker()
    const popover = el.querySelector('.date-picker-popover') as HTMLElement
    expect(popover).toBeTruthy()
    expect(popover.getAttribute('popover')).toBe('manual')
    expect(popover.getAttribute('role')).toBe('dialog')
    el.remove()
  })

  it('handles inside label placement', () => {
    const el = createDatePicker({ label: 'Date', 'label-placement': 'inside' })
    const wrapper = el.querySelector('.date-picker-wrapper') as HTMLElement
    expect(wrapper.dataset.labelPlacement).toBe('inside')
    const fieldWrapper = el.querySelector('.date-picker-field-wrapper') as HTMLElement
    const label = fieldWrapper.querySelector('.date-picker-label') as HTMLElement
    expect(label).toBeTruthy()
    el.remove()
  })

  it('renders calendar structure inside popover', () => {
    const el = createDatePicker()
    const calendar = el.querySelector('.date-picker-calendar') as HTMLElement
    expect(calendar).toBeTruthy()
    const content = el.querySelector('.date-picker-calendar-content') as HTMLElement
    expect(content).toBeTruthy()
    el.remove()
  })

  it('sets full-width data attribute', () => {
    const el = createDatePicker({ 'full-width': '' })
    const wrapper = el.querySelector('.date-picker-wrapper') as HTMLElement
    expect(wrapper.dataset.fullWidth).toBe('true')
    el.remove()
  })

  it('links popover with aria-controls', () => {
    const el = createDatePicker()
    const selectorBtn = el.querySelector('.date-picker-selector-button') as HTMLElement
    const popover = el.querySelector('.date-picker-popover') as HTMLElement
    expect(selectorBtn.getAttribute('aria-controls')).toBe(popover.id)
    el.remove()
  })
})
