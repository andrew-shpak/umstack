import { describe, it, expect, beforeAll } from 'vitest'
import { UmSwitch } from '../elements/um-switch.js'

beforeAll(() => {
  if (!customElements.get('um-switch')) {
    customElements.define('um-switch', UmSwitch)
  }
})

describe('UmSwitch', () => {
  it('renders a label with switch class wrapping a checkbox input with role=switch', () => {
    const el = document.createElement('um-switch') as UmSwitch
    document.body.appendChild(el)

    const label = el.querySelector('label.switch')
    expect(label).toBeTruthy()
    const input = el.querySelector('input.switch-input') as HTMLInputElement
    expect(input).toBeTruthy()
    expect(input.type).toBe('checkbox')
    expect(input.getAttribute('role')).toBe('switch')

    el.remove()
  })

  it('sets data-color', () => {
    const el = document.createElement('um-switch') as UmSwitch
    el.setAttribute('color', 'success')
    document.body.appendChild(el)

    const label = el.querySelector('label') as HTMLLabelElement
    expect(label.dataset.color).toBe('success')

    el.remove()
  })

  it('sets data-size', () => {
    const el = document.createElement('um-switch') as UmSwitch
    el.setAttribute('size', 'sm')
    document.body.appendChild(el)

    const label = el.querySelector('label') as HTMLLabelElement
    expect(label.dataset.size).toBe('sm')

    el.remove()
  })

  it('sets checked state', () => {
    const el = document.createElement('um-switch') as UmSwitch
    el.setAttribute('checked', '')
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.checked).toBe(true)

    el.remove()
  })

  it('handles disabled state', () => {
    const el = document.createElement('um-switch') as UmSwitch
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const label = el.querySelector('label') as HTMLLabelElement
    expect(label.dataset.disabled).toBe('true')
    const input = el.querySelector('input') as HTMLInputElement
    expect(input.disabled).toBe(true)

    el.remove()
  })

  it('handles readonly state', () => {
    const el = document.createElement('um-switch') as UmSwitch
    el.setAttribute('readonly', '')
    document.body.appendChild(el)

    const label = el.querySelector('label') as HTMLLabelElement
    expect(label.dataset.readonly).toBe('true')
    const input = el.querySelector('input') as HTMLInputElement
    expect(input.getAttribute('aria-readonly')).toBe('true')

    el.remove()
  })

  it('sets data-disable-animation', () => {
    const el = document.createElement('um-switch') as UmSwitch
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const label = el.querySelector('label') as HTMLLabelElement
    expect('disableAnimation' in label.dataset).toBe(true)

    el.remove()
  })

  it('renders switch-wrapper and switch-thumb', () => {
    const el = document.createElement('um-switch') as UmSwitch
    document.body.appendChild(el)

    expect(el.querySelector('.switch-wrapper')).toBeTruthy()
    expect(el.querySelector('.switch-thumb')).toBeTruthy()

    el.remove()
  })

  it('dispatches um-change event on change', () => {
    const el = document.createElement('um-switch') as UmSwitch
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

  it('uses default value "on" when no value is set', () => {
    const el = document.createElement('um-switch') as UmSwitch
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.value).toBe('on')

    el.remove()
  })
})
