import { afterEach, describe, expect, it, vi } from 'vitest'
import { UmInput } from '../elements/um-input.js'
import { UmInputOtp } from '../elements/um-input-otp.js'

customElements.define('um-input-lifecycle', UmInput)
customElements.define('um-otp-lifecycle', UmInputOtp)
afterEach(() => document.body.replaceChildren())

function mount(tag: string, attributes = '') {
  document.body.innerHTML = `<form><${tag} ${attributes}></${tag}></form>`
  return document.querySelector(tag)!
}
function enter(input: HTMLInputElement, value: string) {
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
}
function paste(input: HTMLInputElement, text: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
  input.dispatchEvent(event)
}

describe('input lifecycle regressions', () => {
  it('keeps its generated label target and resets to the initial form value', () => {
    const el = mount('um-input-lifecycle', 'value="initial" name="query" label="Query"')
    const input = el.querySelector('input')!
    const id = input.id
    enter(input, 'edited')
    el.setAttribute('error-message', 'Try another query')
    expect(el.querySelector('input')!.id).toBe(id)
    document.querySelector('form')!.reset()
    expect(el.querySelector('input')!.value).toBe('initial')
  })

  it('treats a changed value attribute as the new reset default', () => {
    const el = mount('um-input-lifecycle', 'value="initial" name="query"')
    el.setAttribute('value', 'updated')
    const input = el.querySelector('input')!
    enter(input, 'typed')
    el.setAttribute('size', 'lg')
    document.querySelector('form')!.reset()
    expect(el.querySelector('input')!.value).toBe('updated')
  })

  it('releases obsolete clear and input listeners', () => {
    const el = mount('um-input-lifecycle', 'value="initial"')
    const oldInput = el.querySelector('input')!
    const oldClear = el.querySelector('button')!
    const change = vi.fn()
    el.addEventListener('um-value-change', change)
    el.setAttribute('disabled', '')
    oldClear.click()
    enter(oldInput, 'stale')
    expect(change).not.toHaveBeenCalled()
    el.removeAttribute('disabled')
    const clear = el.querySelector('button')!
    el.remove()
    clear.click()
    expect(change).not.toHaveBeenCalled()
  })
})

describe('OTP editing regressions', () => {
  it('preserves digits, including empty positions, through presentation and length changes', () => {
    const el = mount('um-otp-lifecycle', 'length="4"')
    let cells = [...el.querySelectorAll('input')]
    enter(cells[0]!, '1')
    enter(cells[2]!, '3')
    el.setAttribute('size', 'lg')
    expect(cells.map(cell => cell.value)).toEqual(['1', '', '3', ''])
    el.setAttribute('length', '6')
    cells = [...el.querySelectorAll('input')]
    expect(cells.map(cell => cell.value)).toEqual(['1', '', '3', '', '', ''])
  })

  it('accepts browser autofill and ignores pasted text without digits', () => {
    const el = mount('um-otp-lifecycle', 'length="4"')
    const cells = [...el.querySelectorAll('input')]
    const change = vi.fn()
    el.addEventListener('um-change', change)
    enter(cells[0]!, '123456')
    expect(cells.map(cell => cell.value)).toEqual(['1', '2', '3', '4'])
    expect(document.activeElement).toBe(cells[3])
    paste(cells[0]!, 'words')
    expect(cells.map(cell => cell.value)).toEqual(['1', '2', '3', '4'])
    expect(change).toHaveBeenCalledOnce()
  })

  it.each(['disabled', 'readonly'])('blocks paste and keyboard edits when %s', attribute => {
    const el = mount('um-otp-lifecycle', `value="1234" length="4" ${attribute}`)
    const cells = [...el.querySelectorAll('input')]
    const change = vi.fn()
    el.addEventListener('um-change', change)
    paste(cells[0]!, '9876')
    enter(cells[1]!, '9')
    expect(cells.map(cell => cell.value)).toEqual(['1', '2', '3', '4'])
    expect(change).not.toHaveBeenCalled()
  })

  it('releases removed cells so they cannot edit a resized or disconnected field', () => {
    const el = mount('um-otp-lifecycle', 'length="4"')
    const removed = el.querySelector('input')!
    const change = vi.fn()
    el.addEventListener('um-change', change)
    el.setAttribute('length', '2')
    paste(removed, '12')
    expect(change).not.toHaveBeenCalled()
    const current = el.querySelector('input')!
    el.remove()
    paste(current, '34')
    expect(change).not.toHaveBeenCalled()
  })
})
