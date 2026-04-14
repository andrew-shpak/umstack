import { describe, it, expect, beforeAll, vi } from 'vitest'
import { UmInput } from '../elements/um-input.js'

beforeAll(() => {
  if (!customElements.get('um-input')) {
    customElements.define('um-input', UmInput)
  }
})

describe('UmInput', () => {
  it('renders DOM structure with defaults', () => {
    const el = document.createElement('um-input') as UmInput
    document.body.appendChild(el)

    const wrapper = el.querySelector('.input-wrapper') as HTMLElement
    expect(wrapper).toBeTruthy()
    expect(wrapper.dataset.labelPlacement).toBe('outside')

    const fieldWrapper = el.querySelector('.input-field-wrapper')
    expect(fieldWrapper).toBeTruthy()

    const innerWrapper = el.querySelector('.input-inner-wrapper')
    expect(innerWrapper).toBeTruthy()

    const input = el.querySelector('input.input') as HTMLInputElement
    expect(input).toBeTruthy()
    expect(input.type).toBe('text')

    el.remove()
  })

  it('sets variant, color, size, radius', () => {
    const el = document.createElement('um-input') as UmInput
    el.setAttribute('variant', 'bordered')
    el.setAttribute('color', 'primary')
    el.setAttribute('size', 'lg')
    el.setAttribute('radius', 'full')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.input-wrapper') as HTMLElement
    expect(wrapper.dataset.variant).toBe('bordered')
    expect(wrapper.dataset.color).toBe('primary')
    expect(wrapper.dataset.size).toBe('lg')
    expect(wrapper.dataset.radius).toBe('full')

    el.remove()
  })

  it('places label outside by default', () => {
    const el = document.createElement('um-input') as UmInput
    el.setAttribute('label', 'Name')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.input-wrapper') as HTMLElement
    const label = wrapper.querySelector('.input-label') as HTMLLabelElement
    expect(label).toBeTruthy()
    expect(label.textContent).toBe('Name')
    // Label should be a direct child of wrapper (outside)
    expect(label.parentElement).toBe(wrapper)

    el.remove()
  })

  it('places label inside field-wrapper when label-placement="inside"', () => {
    const el = document.createElement('um-input') as UmInput
    el.setAttribute('label', 'Email')
    el.setAttribute('label-placement', 'inside')
    document.body.appendChild(el)

    const fieldWrapper = el.querySelector('.input-field-wrapper') as HTMLElement
    const label = fieldWrapper.querySelector('.input-label') as HTMLLabelElement
    expect(label).toBeTruthy()
    expect(label.textContent).toBe('Email')

    el.remove()
  })

  it('shows error-message when set', () => {
    const el = document.createElement('um-input') as UmInput
    el.setAttribute('error-message', 'This field is required')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.input-wrapper') as HTMLElement
    expect(wrapper.dataset.invalid).toBe('true')

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.getAttribute('aria-invalid')).toBe('true')

    const error = el.querySelector('.input-error')
    expect(error).toBeTruthy()
    expect(error!.textContent).toBe('This field is required')

    el.remove()
  })

  it('shows description when no error-message', () => {
    const el = document.createElement('um-input') as UmInput
    el.setAttribute('description', 'Enter your name')
    document.body.appendChild(el)

    const desc = el.querySelector('.input-description')
    expect(desc).toBeTruthy()
    expect(desc!.textContent).toBe('Enter your name')

    el.remove()
  })

  it('syncs value attribute to inner input', () => {
    const el = document.createElement('um-input') as UmInput
    el.setAttribute('value', 'hello')
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.value).toBe('hello')

    // Update value attribute
    el.setAttribute('value', 'world')
    expect(input.value).toBe('world')

    el.remove()
  })

  it('dispatches um-value-change on input event', () => {
    const el = document.createElement('um-input') as UmInput
    document.body.appendChild(el)

    const handler = vi.fn()
    el.addEventListener('um-value-change', handler)

    const input = el.querySelector('input') as HTMLInputElement
    input.value = 'test'
    input.dispatchEvent(new Event('input', { bubbles: true }))

    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0][0].detail).toEqual({ value: 'test' })

    el.remove()
  })

  it('has clear button by default', () => {
    const el = document.createElement('um-input') as UmInput
    document.body.appendChild(el)

    const clearBtn = el.querySelector('.input-clear-btn')
    expect(clearBtn).toBeTruthy()

    el.remove()
  })

  it('dispatches um-clear and um-value-change on clear', () => {
    const el = document.createElement('um-input') as UmInput
    el.setAttribute('value', 'hello')
    document.body.appendChild(el)

    const clearHandler = vi.fn()
    const valueHandler = vi.fn()
    el.addEventListener('um-clear', clearHandler)
    el.addEventListener('um-value-change', valueHandler)

    const clearBtn = el.querySelector('.input-clear-btn') as HTMLButtonElement
    clearBtn.click()

    expect(clearHandler).toHaveBeenCalledTimes(1)
    expect(valueHandler).toHaveBeenCalledTimes(1)
    expect(valueHandler.mock.calls[0][0].detail).toEqual({ value: '' })

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.value).toBe('')

    el.remove()
  })

  it('hides clear button when clearable="false"', () => {
    const el = document.createElement('um-input') as UmInput
    el.setAttribute('clearable', 'false')
    document.body.appendChild(el)

    const clearBtn = el.querySelector('.input-clear-btn')
    expect(clearBtn).toBeNull()

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-input') as UmInput
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.input-wrapper') as HTMLElement
    expect(wrapper.dataset.disabled).toBe('true')

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.disabled).toBe(true)

    // Clear button should not be present when disabled
    const clearBtn = el.querySelector('.input-clear-btn')
    expect(clearBtn).toBeNull()

    el.remove()
  })

  it('sets required state', () => {
    const el = document.createElement('um-input') as UmInput
    el.setAttribute('required', '')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.input-wrapper') as HTMLElement
    expect(wrapper.dataset.required).toBe('true')

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.required).toBe(true)

    el.remove()
  })

  it('passes input attributes to inner input', () => {
    const el = document.createElement('um-input') as UmInput
    el.setAttribute('name', 'email')
    el.setAttribute('type', 'email')
    el.setAttribute('placeholder', 'Enter email')
    el.setAttribute('autocomplete', 'email')
    el.setAttribute('minlength', '5')
    el.setAttribute('maxlength', '50')
    el.setAttribute('pattern', '.+@.+')
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.name).toBe('email')
    expect(input.type).toBe('email')
    expect(input.placeholder).toBe('Enter email')
    expect(input.autocomplete).toBe('email')
    expect(input.minLength).toBe(5)
    expect(input.maxLength).toBe(50)
    expect(input.pattern).toBe('.+@.+')

    el.remove()
  })
})
