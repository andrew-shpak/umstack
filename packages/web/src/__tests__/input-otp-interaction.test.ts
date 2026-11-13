import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmInputOtp } from '../elements/um-input-otp.js'

beforeAll(() => {
  customElements.define('um-otp-interaction', UmInputOtp)
})

afterEach(() => document.body.replaceChildren())

function mount(value = '', length = 4) {
  const element = document.createElement('um-otp-interaction') as UmInputOtp
  element.setAttribute('length', String(length))
  element.setAttribute('value', value)
  document.body.appendChild(element)
  return element
}

function cells(element: HTMLElement): HTMLInputElement[] {
  return [...element.querySelectorAll('input')]
}

function enter(input: HTMLInputElement, value: string) {
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

function key(input: HTMLInputElement, value: string) {
  const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true })
  input.dispatchEvent(event)
  return event
}

function paste(input: HTMLInputElement, text: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
  input.dispatchEvent(event)
  return event
}

describe('OTP interactions', () => {
  it('applies a sanitized owner value without replacing cells or emitting a user change', () => {
    const element = mount('1234')
    const inputs = cells(element)
    const change = vi.fn()
    element.addEventListener('um-change', change)
    inputs[1]!.focus()

    element.setAttribute('value', 'a9-8 765')

    expect(cells(element)).toEqual(inputs)
    expect(inputs.map(input => input.value)).toEqual(['9', '8', '7', '6'])
    expect(document.activeElement).toBe(inputs[1])
    expect(change).not.toHaveBeenCalled()

    element.removeAttribute('value')
    expect(inputs.map(input => input.value)).toEqual(['', '', '', ''])
    expect(change).not.toHaveBeenCalled()
  })

  it('distributes autofill from a middle cell and retains preceding digits', () => {
    const element = mount('1234')
    const inputs = cells(element)
    const change = vi.fn()
    element.addEventListener('um-change', change)

    enter(inputs[1]!, '9876')

    expect(inputs.map(input => input.value)).toEqual(['1', '9', '8', '7'])
    expect(document.activeElement).toBe(inputs[3])
    expect(change).toHaveBeenCalledOnce()
    expect(change.mock.calls[0]![0].detail).toEqual({ value: '1987' })
  })

  it('restores an invalid mixed entry without moving focus or notifying the owner', () => {
    const element = mount('1234')
    const inputs = cells(element)
    const change = vi.fn()
    element.addEventListener('um-change', change)
    inputs[2]!.focus()

    enter(inputs[2]!, '9x')

    expect(inputs.map(input => input.value)).toEqual(['1', '2', '3', '4'])
    expect(document.activeElement).toBe(inputs[2])
    expect(change).not.toHaveBeenCalled()
  })

  it('clears only the edited cell and leaves later digits in place', () => {
    const element = mount('1234')
    const inputs = cells(element)
    const change = vi.fn()
    element.addEventListener('um-change', change)
    inputs[1]!.focus()

    enter(inputs[1]!, '')

    expect(inputs.map(input => input.value)).toEqual(['1', '', '3', '4'])
    expect(document.activeElement).toBe(inputs[1])
    expect(change).toHaveBeenCalledOnce()
    expect(change.mock.calls[0]![0].detail).toEqual({ value: '134' })
  })

  it('clears a populated cell with Backspace before moving to the previous cell', () => {
    const element = mount('1234')
    const inputs = cells(element)
    const change = vi.fn()
    element.addEventListener('um-change', change)
    inputs[2]!.focus()

    expect(key(inputs[2]!, 'Backspace').defaultPrevented).toBe(true)
    expect(inputs.map(input => input.value)).toEqual(['1', '2', '', '4'])
    expect(document.activeElement).toBe(inputs[2])

    expect(key(inputs[2]!, 'Backspace').defaultPrevented).toBe(true)
    expect(inputs.map(input => input.value)).toEqual(['1', '', '', '4'])
    expect(document.activeElement).toBe(inputs[1])
    expect(change.mock.calls.map(([event]) => event.detail.value)).toEqual(['124', '14'])
  })

  it('keeps Backspace at the first cell within the field', () => {
    const element = mount('1234')
    const inputs = cells(element)

    key(inputs[0]!, 'Backspace')
    key(inputs[0]!, 'Backspace')

    expect(document.activeElement).toBe(inputs[0])
    expect(inputs.map(input => input.value)).toEqual(['', '2', '3', '4'])
  })

  it('supports readonly arrow navigation without changing digits or crossing boundaries', () => {
    const element = mount('1234')
    element.setAttribute('readonly', '')
    const inputs = cells(element)
    const change = vi.fn()
    element.addEventListener('um-change', change)
    inputs[0]!.focus()

    expect(key(inputs[0]!, 'ArrowLeft').defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(inputs[0])
    expect(key(inputs[0]!, 'ArrowRight').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(inputs[1])
    expect(key(inputs[1]!, 'ArrowLeft').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(inputs[0])
    inputs[3]!.focus()
    expect(key(inputs[3]!, 'ArrowRight').defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(inputs[3])
    expect(key(inputs[3]!, 'Backspace').defaultPrevented).toBe(false)
    expect(inputs.map(input => input.value)).toEqual(['1', '2', '3', '4'])
    expect(change).not.toHaveBeenCalled()
  })

  it('blocks synthetic keyboard edits while disabled and restores interaction when enabled', () => {
    const element = mount('1234')
    const inputs = cells(element)
    const change = vi.fn()
    element.addEventListener('um-change', change)
    element.setAttribute('disabled', '')

    expect(key(inputs[1]!, 'Backspace').defaultPrevented).toBe(false)
    expect(key(inputs[1]!, 'ArrowRight').defaultPrevented).toBe(false)
    expect(inputs.map(input => input.value)).toEqual(['1', '2', '3', '4'])
    expect(inputs.every(input => input.disabled)).toBe(true)
    expect(change).not.toHaveBeenCalled()

    element.removeAttribute('disabled')
    key(inputs[1]!, 'Backspace')
    expect(inputs.every(input => !input.disabled)).toBe(true)
    expect(inputs.map(input => input.value)).toEqual(['1', '', '3', '4'])
    expect(change).toHaveBeenCalledOnce()
  })

  it('commits a sanitized paste before one bubbling, composed change notification', () => {
    const element = mount('1234')
    const inputs = cells(element)
    const observed: { value: string; cells: string[]; composed: boolean; bubbles: boolean }[] = []
    const observe = (event: Event) => {
      observed.push({
        value: (event as CustomEvent<{ value: string }>).detail.value,
        cells: inputs.map(input => input.value),
        composed: event.composed,
        bubbles: event.bubbles,
      })
    }
    document.body.addEventListener('um-change', observe)

    const event = paste(inputs[2]!, 'Code: 98-765')
    document.body.removeEventListener('um-change', observe)

    expect(event.defaultPrevented).toBe(true)
    expect(observed).toEqual([{
      value: '9876', cells: ['9', '8', '7', '6'], composed: true, bubbles: true,
    }])
    expect(document.activeElement).toBe(inputs[3])
  })

  it('clears remaining cells when a shorter code is pasted', () => {
    const element = mount('1234')
    const inputs = cells(element)

    paste(inputs[3]!, '9 8')

    expect(inputs.map(input => input.value)).toEqual(['9', '8', '', ''])
    expect(document.activeElement).toBe(inputs[2])
  })

  it('discards truncated digits instead of restoring them when the field grows again', () => {
    const element = mount('1234')
    const change = vi.fn()
    element.addEventListener('um-change', change)

    element.setAttribute('length', '2')
    expect(cells(element).map(input => input.value)).toEqual(['1', '2'])
    element.setAttribute('length', '4')

    expect(cells(element).map(input => input.value)).toEqual(['1', '2', '', ''])
    expect(cells(element).map(input => input.getAttribute('aria-label'))).toEqual([
      'Digit 1 of 4', 'Digit 2 of 4', 'Digit 3 of 4', 'Digit 4 of 4',
    ])
    expect(change).not.toHaveBeenCalled()
  })

  it('preserves edited digits on reconnect and releases every previous cell listener', () => {
    const element = mount('1234')
    const oldInputs = cells(element)
    enter(oldInputs[1]!, '')
    const change = vi.fn()
    element.addEventListener('um-change', change)

    element.remove()
    document.body.appendChild(element)
    const currentInputs = cells(element)
    expect(currentInputs.map(input => input.value)).toEqual(['1', '', '3', '4'])

    enter(oldInputs[0]!, '9')
    key(oldInputs[2]!, 'Backspace')
    paste(oldInputs[3]!, '5678')
    expect(change).not.toHaveBeenCalled()
    expect(currentInputs.map(input => input.value)).toEqual(['1', '', '3', '4'])

    enter(currentInputs[1]!, '2')
    expect(change).toHaveBeenCalledOnce()
    expect(change.mock.calls[0]![0].detail).toEqual({ value: '1234' })
  })
})
