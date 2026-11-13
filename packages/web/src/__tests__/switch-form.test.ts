import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmSwitch } from '../elements/um-switch.js'

beforeAll(() => { if (!customElements.get('um-switch')) customElements.define('um-switch', UmSwitch) })
afterEach(() => document.body.replaceChildren())

function mount(attributes: Record<string, string> = {}) {
  const form = document.createElement('form')
  const control = document.createElement('um-switch') as UmSwitch
  control.textContent = 'Notifications'
  control.setAttribute('name', 'notify')
  for (const [key, value] of Object.entries(attributes)) control.setAttribute(key, value)
  form.append(control)
  document.body.append(form)
  return { form, control, input: control.querySelector('input')! }
}

describe('Switch native form reference', () => {
  it('keeps readonly controls focusable and submitted while disabled controls are excluded', () => {
    const { form, control, input } = mount({ checked: '', readonly: '', required: '' })
    const changed = vi.fn()
    control.addEventListener('um-change', changed)
    input.focus()
    expect(document.activeElement).toBe(input)
    input.click()
    expect(input.checked).toBe(true)
    expect(input.required).toBe(false)
    expect(new FormData(form).getAll('notify')).toEqual(['on'])
    expect(changed).not.toHaveBeenCalled()
    control.setAttribute('disabled', '')
    expect(new FormData(form).has('notify')).toBe(false)
  })

  it('restores defaults without another change and respects reset cancellation', () => {
    const { form, control, input } = mount({ checked: '' })
    const changed = vi.fn()
    control.addEventListener('um-change', changed)
    input.click()
    expect(control.checked).toBe(false)
    form.reset()
    expect(control.checked).toBe(true)
    expect(changed).toHaveBeenCalledOnce()
    input.click()
    form.addEventListener('reset', event => event.preventDefault(), { once: true })
    form.reset()
    expect(control.checked).toBe(false)
  })

  it('preserves changed native state through appearance updates and reconnects', () => {
    const { form, control, input } = mount()
    input.click()
    control.setAttribute('color', 'success')
    control.remove()
    form.append(control)
    expect(control.querySelector('input')).toBe(input)
    expect(control.checked).toBe(true)
    expect(new FormData(form).get('notify')).toBe('on')
    form.reset()
    expect(control.checked).toBe(false)
  })
})
