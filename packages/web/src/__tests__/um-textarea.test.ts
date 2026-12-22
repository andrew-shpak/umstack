import { describe, it, expect, beforeAll, vi } from 'vitest'
import { UmTextarea } from '../elements/um-textarea.js'

beforeAll(() => {
  if (!customElements.get('um-textarea')) {
    customElements.define('um-textarea', UmTextarea)
  }
})

describe('UmTextarea', () => {
  it('renders DOM structure with defaults', () => {
    const el = document.createElement('um-textarea') as UmTextarea
    document.body.appendChild(el)

    const wrapper = el.querySelector('.textarea-wrapper') as HTMLElement
    expect(wrapper).toBeTruthy()
    expect(wrapper.dataset.labelPlacement).toBe('outside')

    const fieldWrapper = el.querySelector('.textarea-field-wrapper')
    expect(fieldWrapper).toBeTruthy()

    const textarea = el.querySelector('textarea.textarea') as HTMLTextAreaElement
    expect(textarea).toBeTruthy()

    el.remove()
  })

  it('sets variant, color, size, radius', () => {
    const el = document.createElement('um-textarea') as UmTextarea
    el.setAttribute('variant', 'bordered')
    el.setAttribute('color', 'primary')
    el.setAttribute('size', 'lg')
    el.setAttribute('radius', 'full')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.textarea-wrapper') as HTMLElement
    expect(wrapper.dataset.variant).toBe('bordered')
    expect(wrapper.dataset.color).toBe('primary')
    expect(wrapper.dataset.size).toBe('lg')
    expect(wrapper.dataset.radius).toBe('full')

    el.remove()
  })

  it('places label outside by default', () => {
    const el = document.createElement('um-textarea') as UmTextarea
    el.setAttribute('label', 'Description')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.textarea-wrapper') as HTMLElement
    const label = wrapper.querySelector('.textarea-label') as HTMLLabelElement
    expect(label).toBeTruthy()
    expect(label.textContent).toBe('Description')
    expect(label.parentElement).toBe(wrapper)

    el.remove()
  })

  it('places label inside when label-placement="inside"', () => {
    const el = document.createElement('um-textarea') as UmTextarea
    el.setAttribute('label', 'Notes')
    el.setAttribute('label-placement', 'inside')
    document.body.appendChild(el)

    const fieldWrapper = el.querySelector('.textarea-field-wrapper') as HTMLElement
    const label = fieldWrapper.querySelector('.textarea-label')
    expect(label).toBeTruthy()
    expect(label!.textContent).toBe('Notes')

    el.remove()
  })

  it('shows error-message when set', () => {
    const el = document.createElement('um-textarea') as UmTextarea
    el.setAttribute('error-message', 'Required field')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.textarea-wrapper') as HTMLElement
    expect(wrapper.dataset.invalid).toBe('true')

    const textarea = el.querySelector('textarea') as HTMLTextAreaElement
    expect(textarea.getAttribute('aria-invalid')).toBe('true')

    const error = el.querySelector('.input-error')
    expect(error).toBeTruthy()
    expect(error!.textContent).toBe('Required field')

    el.remove()
  })

  it('dispatches um-value-change on input', () => {
    const el = document.createElement('um-textarea') as UmTextarea
    document.body.appendChild(el)

    const handler = vi.fn()
    el.addEventListener('um-value-change', handler)

    const textarea = el.querySelector('textarea') as HTMLTextAreaElement
    textarea.value = 'test'
    textarea.dispatchEvent(new Event('input', { bubbles: true }))

    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0]![0].detail).toEqual({ value: 'test' })

    el.remove()
  })

  it('dispatches um-clear when clear button clicked', () => {
    const el = document.createElement('um-textarea') as UmTextarea
    el.setAttribute('value', 'hello')
    document.body.appendChild(el)

    const clearHandler = vi.fn()
    el.addEventListener('um-clear', clearHandler)

    const clearBtn = el.querySelector('.clear-button') as HTMLButtonElement
    clearBtn.click()

    expect(clearHandler).toHaveBeenCalledTimes(1)

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-textarea') as UmTextarea
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.textarea-wrapper') as HTMLElement
    expect(wrapper.dataset.disabled).toBe('true')

    const textarea = el.querySelector('textarea') as HTMLTextAreaElement
    expect(textarea.disabled).toBe(true)

    el.remove()
  })

  it('sets rows attribute', () => {
    const el = document.createElement('um-textarea') as UmTextarea
    el.setAttribute('rows', '5')
    document.body.appendChild(el)

    const textarea = el.querySelector('textarea') as HTMLTextAreaElement
    expect(textarea.rows).toBe(5)

    el.remove()
  })
})
