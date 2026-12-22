import { afterEach, describe, expect, it, vi } from 'vitest'
import { UmInput } from '../elements/um-input.js'

customElements.define('um-input', UmInput)
afterEach(() => document.body.replaceChildren())
function mount() {
  document.body.innerHTML = '<um-input label="Email" description="Work address"></um-input>'
  return document.querySelector<UmInput>('um-input')!
}
describe('UmInput validation', () => {
  it('connects its label and description with the field', () => {
    const el = mount()
    const input = el.querySelector('input')!
    expect(el.querySelector('label')!.htmlFor).toBe(input.id)
    expect(document.getElementById(input.getAttribute('aria-describedby')!)!.textContent).toBe('Work address')
  })
  it('preserves entered text, focus, and selection when validation changes', () => {
    const el = mount()
    const input = el.querySelector('input')!
    input.value = 'draft'
    input.focus()
    input.setSelectionRange(1, 3)
    el.setAttribute('validation-state', 'invalid')
    const updated = el.querySelector('input')!
    expect(updated.value).toBe('draft')
    expect(updated.getAttribute('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(updated)
    expect(updated.selectionStart).toBe(1)
    expect(updated.selectionEnd).toBe(3)
    el.setAttribute('validation-state', 'warning')
    expect(el.querySelector('input')!.hasAttribute('aria-invalid')).toBe(false)
    el.setAttribute('error-message', 'Invalid email')
    expect(el.querySelector('[data-validation-state]')!.getAttribute('data-validation-state')).toBe('invalid')
  })
  it('synchronizes external values and emits one event when cleared', () => {
    const el = mount()
    const change = vi.fn()
    el.addEventListener('um-value-change', change)
    el.setAttribute('value', 'person@example.com')
    expect(el.querySelector('input')!.value).toBe('person@example.com')
    el.querySelector('button')!.click()
    expect(el.querySelector('input')!.value).toBe('')
    expect(change).toHaveBeenCalledOnce()
    expect((change.mock.calls[0]![0] as CustomEvent).detail.value).toBe('')
  })
})
