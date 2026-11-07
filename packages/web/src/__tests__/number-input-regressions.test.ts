import { afterEach, describe, expect, it, vi } from 'vitest'
import { UmNumberInput } from '../elements/um-number-input.js'

customElements.define('um-number-input-regressions', UmNumberInput)
afterEach(() => document.body.replaceChildren())

function mount(attributes = '') {
  document.body.innerHTML = `<um-number-input-regressions ${attributes}></um-number-input-regressions>`
  return document.body.firstElementChild as UmNumberInput
}

describe('number input editing regressions', () => {
  it('preserves the current draft, selection and label target when validation rerenders', () => {
    const el = mount('value="2" label="Quantity"')
    const input = el.querySelector('input')!
    const id = input.id
    input.focus()
    input.value = '12.50'
    input.setSelectionRange(2, 4)
    input.dispatchEvent(new Event('input', { bubbles: true }))
    el.setAttribute('error-message', 'Check quantity')
    const current = el.querySelector('input')!
    expect(current.value).toBe('12.50')
    expect(document.activeElement).toBe(current)
    expect([current.selectionStart, current.selectionEnd]).toEqual([2, 4])
    expect(current.id).toBe(id)
    expect(el.querySelector('label')!.htmlFor).toBe(id)
  })

  it.each([
    ['value="0" min="-10" step="1"', '1'],
    ['value="0.25" step="1"', '1.25'],
    ['value="0" step="1e-7"', '1e-7'],
    ['value="2" step="-1"', '3'],
  ])('increments accurately for %s', (attributes, expected) => {
    const el = mount(attributes)
    el.querySelector('button')!.click()
    expect(el.querySelector('input')!.value).toBe(expected)
  })

  it('ignores stale controls after rerender and disconnect', () => {
    const el = mount('value="2"')
    const change = vi.fn()
    el.addEventListener('um-value-change', change)
    const staleInput = el.querySelector('input')!
    const staleButton = el.querySelector('button')!
    el.setAttribute('size', 'lg')
    staleButton.click()
    staleInput.dispatchEvent(new Event('input', { bubbles: true }))
    expect(change).not.toHaveBeenCalled()
    const button = el.querySelector('button')!
    el.remove()
    button.click()
    expect(change).not.toHaveBeenCalled()
  })

  it('resets to its initial value after edits and presentation updates', async () => {
    const form = document.createElement('form')
    const el = mount('value="3" name="quantity"')
    form.append(el)
    document.body.append(form)
    const input = el.querySelector('input')!
    input.value = '8'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    el.setAttribute('size', 'lg')
    form.reset()
    await Promise.resolve()
    expect(el.querySelector('input')!.value).toBe('3')
    expect(new FormData(form).get('quantity')).toBe('3')
  })

  it('treats a changed value attribute as the new reset default', () => {
    const form = document.createElement('form')
    const el = mount('value="3" name="quantity"')
    form.append(el)
    document.body.append(form)
    el.setAttribute('value', '7')
    const input = el.querySelector('input')!
    input.value = '9'
    form.reset()
    expect(input.value).toBe('7')
  })

  it('steps with ArrowUp and ArrowDown like the native spin button and respects bounds', () => {
    const el = mount('value="9" min="0" max="10" step="0.5"')
    const input = el.querySelector('input')!
    const change = vi.fn()
    el.addEventListener('um-value-change', change)
    const press = (key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      input.dispatchEvent(event)
      return event
    }
    expect(press('ArrowUp').defaultPrevented).toBe(true)
    expect(input.value).toBe('9.5')
    press('ArrowUp')
    press('ArrowUp')
    expect(input.value).toBe('10')
    press('ArrowDown')
    expect(input.value).toBe('9.5')
    expect(change).toHaveBeenLastCalledWith(expect.objectContaining({ detail: { value: '9.5' } }))
    expect(press('a').defaultPrevented).toBe(false)
  })

  it.each(['disabled', 'readonly'])('does not step from the keyboard when %s', attribute => {
    const el = mount(`value="4" ${attribute}`)
    const input = el.querySelector('input')!
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }))
    expect(input.value).toBe('4')
  })
})
