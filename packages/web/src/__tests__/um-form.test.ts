import { afterEach, describe, expect, it, vi } from 'vitest'
import { UmForm } from '../elements/um-form.js'

customElements.define('um-form', UmForm)
afterEach(() => document.body.replaceChildren())
function mount() {
  document.body.innerHTML = '<um-form><input name="email" type="email" required><button type="submit" name="action" value="save">Save</button></um-form>'
  return document.querySelector<UmForm>('um-form')!
}

describe('UmForm', () => {
  it('blocks invalid native submits and submits named data after validation', () => {
    const el = mount()
    const submit = vi.fn((event: Event) => event.preventDefault())
    el.addEventListener('um-submit', submit)
    el.form!.requestSubmit()
    expect(submit).not.toHaveBeenCalled()
    el.querySelector('input')!.value = 'person@example.com'
    el.form!.requestSubmit(el.querySelector('button')!)
    expect(submit).toHaveBeenCalledOnce()
    expect(Object.fromEntries((submit.mock.calls[0]![0] as CustomEvent).detail.data)).toEqual({ email: 'person@example.com', action: 'save' })
  })
  it('propagates cancellation to the native submit event', () => {
    const el = mount()
    el.addEventListener('um-submit', event => event.preventDefault())
    const event = new SubmitEvent('submit', { bubbles: true, cancelable: true })
    expect(el.form!.dispatchEvent(event)).toBe(false)
    expect(event.defaultPrevented).toBe(true)
  })
  it('preserves fields, values, and focus when options change', () => {
    const el = mount()
    const form = el.form
    const input = el.querySelector('input')!
    input.value = 'draft@example.com'
    input.focus()
    el.setAttribute('validation-behavior', 'aria')
    el.setAttribute('inline', '')
    expect(el.form).toBe(form)
    expect(input.value).toBe('draft@example.com')
    expect(document.activeElement).toBe(input)
    expect(form!.noValidate).toBe(true)
    el.removeAttribute('validation-behavior')
    expect(form!.noValidate).toBe(false)
  })
  it('forwards form attributes and resets native controls', () => {
    const el = mount()
    el.setAttribute('method', 'post')
    el.setAttribute('action', '/submit')
    expect(el.form!.getAttribute('action')).toBe('/submit')
    expect(el.form!.method).toBe('post')
    el.querySelector('input')!.value = 'draft@example.com'
    el.form!.reset()
    expect(el.querySelector('input')!.value).toBe('')
    el.remove()
    document.body.append(el)
    expect(el.querySelectorAll('form')).toHaveLength(1)
  })
})
