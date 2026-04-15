import { describe, it, expect, beforeAll } from 'vitest'
import { UmCheckbox } from '../elements/um-checkbox.js'

beforeAll(() => {
  if (!customElements.get('um-checkbox')) {
    customElements.define('um-checkbox', UmCheckbox)
  }
})

describe('UmCheckbox', () => {
  it('renders a label with checkbox class wrapping an input', () => {
    const el = document.createElement('um-checkbox') as UmCheckbox
    document.body.appendChild(el)

    const label = el.querySelector('label.checkbox')
    expect(label).toBeTruthy()
    const input = el.querySelector('input.checkbox-input') as HTMLInputElement
    expect(input).toBeTruthy()
    expect(input.type).toBe('checkbox')

    el.remove()
  })

  it('sets data-color', () => {
    const el = document.createElement('um-checkbox') as UmCheckbox
    el.setAttribute('color', 'success')
    document.body.appendChild(el)

    const label = el.querySelector('label') as HTMLLabelElement
    expect(label.dataset.color).toBe('success')

    el.remove()
  })

  it('sets data-size', () => {
    const el = document.createElement('um-checkbox') as UmCheckbox
    el.setAttribute('size', 'sm')
    document.body.appendChild(el)

    const label = el.querySelector('label') as HTMLLabelElement
    expect(label.dataset.size).toBe('sm')

    el.remove()
  })

  it('sets data-radius', () => {
    const el = document.createElement('um-checkbox') as UmCheckbox
    el.setAttribute('radius', 'full')
    document.body.appendChild(el)

    const label = el.querySelector('label') as HTMLLabelElement
    expect(label.dataset.radius).toBe('full')

    el.remove()
  })

  it('sets checked state', () => {
    const el = document.createElement('um-checkbox') as UmCheckbox
    el.setAttribute('checked', '')
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.checked).toBe(true)

    el.remove()
  })

  it('sets indeterminate state', () => {
    const el = document.createElement('um-checkbox') as UmCheckbox
    el.setAttribute('indeterminate', '')
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.indeterminate).toBe(true)
    expect(input.getAttribute('aria-checked')).toBe('mixed')

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-checkbox') as UmCheckbox
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.disabled).toBe(true)

    el.remove()
  })

  it('sets data-line-through', () => {
    const el = document.createElement('um-checkbox') as UmCheckbox
    el.setAttribute('line-through', '')
    document.body.appendChild(el)

    const label = el.querySelector('label') as HTMLLabelElement
    expect('lineThrough' in label.dataset).toBe(true)

    el.remove()
  })

  it('sets data-disable-animation', () => {
    const el = document.createElement('um-checkbox') as UmCheckbox
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const label = el.querySelector('label') as HTMLLabelElement
    expect('disableAnimation' in label.dataset).toBe(true)

    el.remove()
  })

  it('renders the checkmark icon', () => {
    const el = document.createElement('um-checkbox') as UmCheckbox
    document.body.appendChild(el)

    const icon = el.querySelector('.checkbox-icon')
    expect(icon).toBeTruthy()
    const svg = icon?.querySelector('svg')
    expect(svg).toBeTruthy()

    el.remove()
  })

  it('dispatches um-change event on change', () => {
    const el = document.createElement('um-checkbox') as UmCheckbox
    document.body.appendChild(el)

    let detail: any = null
    el.addEventListener('um-change', (e: any) => {
      detail = e.detail
    })

    const input = el.querySelector('input') as HTMLInputElement
    input.checked = true
    input.dispatchEvent(new Event('change', { bubbles: true }))

    expect(detail).toEqual({ checked: true })

    el.remove()
  })
})
