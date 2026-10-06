import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { InputOTP } from '../input-otp.js'
import { NumberInput } from '../number-input.js'
import { Textarea } from '../textarea.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })

function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}

function enter(input: HTMLInputElement | HTMLTextAreaElement, value: string) {
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
  root.flush()
}

function paste(input: HTMLInputElement, value: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => value } })
  input.dispatchEvent(event)
  root.flush()
  return event
}

function key(input: HTMLInputElement, value: string) {
  const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true })
  input.dispatchEvent(event)
  root.flush()
  return event
}

async function flushReset() {
  await new Promise<void>(resolve => queueMicrotask(resolve))
  root.flush()
}

describe('NumberInput', () => {
  it('steps from zero with a nonzero minimum and avoids floating point artifacts', () => {
    const change = vi.fn()
    const container = mount(<NumberInput defaultValue="0" min={-1} step={0.1} onValueChange={change} />)
    const input = container.querySelector('input')!
    const increase = container.querySelector<HTMLButtonElement>('[aria-label="Increase value"]')!
    increase.click()
    expect(input.value).toBe('0.1')
    increase.click()
    increase.click()
    expect(input.value).toBe('0.3')
    expect(change.mock.calls.map(([value]) => value)).toEqual(['0.1', '0.2', '0.3'])
    expect(document.activeElement).toBe(input)
  })

  it('preserves fractional values for integer steps and supports exponent steps', () => {
    const container = mount(<NumberInput defaultValue="1.25" />)
    const input = container.querySelector('input')!
    container.querySelector<HTMLButtonElement>('[aria-label="Increase value"]')!.click()
    expect(input.value).toBe('2.25')
    enter(input, '0.0000002')
    root.render(<NumberInput defaultValue="1.25" step={0.0000001} />)
    root.flush()
    container.querySelector<HTMLButtonElement>('[aria-label="Increase value"]')!.click()
    expect(Number(input.value)).toBe(0.0000003)
  })

  it('clamps steps to bounds and uses the latest callback without submitting the form', () => {
    const old = vi.fn()
    const current = vi.fn()
    const submit = vi.fn((event: Event) => event.preventDefault())
    const container = mount(<form><NumberInput name="quantity" defaultValue="1.9" min={1} max={2} step={0.2} onValueChange={old} /></form>)
    const form = container.querySelector('form')!
    const input = container.querySelector('input')!
    form.addEventListener('submit', submit)
    root.render(<form><NumberInput name="quantity" defaultValue="1.9" min={1} max={2} step={0.2} onValueChange={current} /></form>)
    root.flush()
    container.querySelector<HTMLButtonElement>('[aria-label="Increase value"]')!.click()
    expect(input.value).toBe('2')
    expect(current).toHaveBeenCalledExactlyOnceWith('2')
    expect(old).not.toHaveBeenCalled()
    expect(new FormData(form).get('quantity')).toBe('2')
    expect(submit).not.toHaveBeenCalled()
    enter(input, '1')
    container.querySelector<HTMLButtonElement>('[aria-label="Decrease value"]')!.click()
    expect(input.value).toBe('1')
  })

  it('associates labels and helpers and applies native numeric constraints', () => {
    const container = mount(<form><NumberInput name="quantity" label="Quantity" description="Between one and three" min={1} max={3} step={0.5} required /></form>)
    const input = container.querySelector('input')!
    const form = container.querySelector('form')!
    expect(container.querySelector('label')!.htmlFor).toBe(input.id)
    expect(input.id).not.toBe('')
    expect(container.querySelector(`#${input.getAttribute('aria-describedby')}`)!.textContent).toContain('Between one and three')
    expect(form.checkValidity()).toBe(false)
    enter(input, '4')
    expect(input.validity.rangeOverflow).toBe(true)
    enter(input, '2.25')
    expect(input.validity.stepMismatch).toBe(true)
    enter(input, '2.5')
    expect(form.checkValidity()).toBe(true)
    root.render(<form><NumberInput name="quantity" label="Quantity" errorMessage="Choose a supported quantity" /></form>)
    root.flush()
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(container.querySelector(`#${input.getAttribute('aria-describedby')}`)!.textContent).toContain('Choose a supported quantity')
  })

  it('blocks edits when disabled or readonly and releases input listeners on disposal', () => {
    const change = vi.fn()
    const container = mount(<form><NumberInput name="quantity" value="2" disabled onValueChange={change} /></form>)
    const input = container.querySelector('input')!
    container.querySelector('button')!.click()
    input.dispatchEvent(new Event('input', { bubbles: true }))
    expect(change).not.toHaveBeenCalled()
    expect(new FormData(container.querySelector('form')!).has('quantity')).toBe(false)
    root.render(<form><NumberInput name="quantity" value="2" readOnly onValueChange={change} /></form>)
    root.flush()
    expect(container.querySelector('button')).toBeNull()
    expect(input.readOnly).toBe(true)
    input.dispatchEvent(new Event('input', { bubbles: true }))
    expect(change).not.toHaveBeenCalled()
    root.dispose()
    input.dispatchEvent(new Event('input', { bubbles: true }))
    expect(change).not.toHaveBeenCalled()
  })

  it('restores native defaults and keeps controlled changes pending, including after reset', async () => {
    const change = vi.fn()
    const container = mount(<form><NumberInput name="quantity" defaultValue="2" onValueChange={change} /></form>)
    const input = container.querySelector('input')!
    const form = container.querySelector('form')!
    enter(input, '5')
    form.reset()
    await flushReset()
    expect(input.value).toBe('2')
    root.render(<form><NumberInput name="quantity" defaultValue="2" onValueChange={change} /></form>)
    root.flush()
    expect(input.value).toBe('2')
    expect(change).toHaveBeenCalledExactlyOnceWith('5')
    root.render(<form><NumberInput name="quantity" value="3" defaultValue="2" onValueChange={change} /></form>)
    root.flush()
    enter(input, '4')
    expect(change).toHaveBeenLastCalledWith('4')
    expect(input.value).toBe('3')
    form.reset()
    await flushReset()
    expect(input.value).toBe('3')
    expect(new FormData(form).get('quantity')).toBe('3')
    expect(change).toHaveBeenCalledTimes(2)
  })
})

describe('Textarea', () => {
  it('associates its label and helper and updates error accessibility', () => {
    const container = mount(<Textarea label="Notes" description="Keep it short" />)
    const textarea = container.querySelector('textarea')!
    expect(container.querySelector('label')!.htmlFor).toBe(textarea.id)
    expect(textarea.id).not.toBe('')
    expect(container.querySelector(`#${textarea.getAttribute('aria-describedby')}`)!.textContent).toBe('Keep it short')
    root.render(<Textarea label="Notes" errorMessage="Notes are required" />)
    root.flush()
    expect(textarea.getAttribute('aria-invalid')).toBe('true')
    expect(container.querySelector(`#${textarea.getAttribute('aria-describedby')}`)!.textContent).toBe('Notes are required')
    root.render(<Textarea label="Notes" />)
    root.flush()
    expect(textarea.hasAttribute('aria-describedby')).toBe(false)
    expect(textarea.hasAttribute('aria-invalid')).toBe(false)
  })

  it('preserves user edits on rerender and clears with the latest callback without submitting', () => {
    const old = vi.fn()
    const current = vi.fn()
    const submit = vi.fn((event: Event) => event.preventDefault())
    const container = mount(<form><Textarea name="notes" defaultValue="Initial" onValueChange={old} /></form>)
    const form = container.querySelector('form')!
    const textarea = container.querySelector('textarea')!
    form.addEventListener('submit', submit)
    enter(textarea, 'Edited')
    root.render(<form><Textarea name="notes" defaultValue="Initial" onValueChange={current} /></form>)
    root.flush()
    expect(textarea.value).toBe('Edited')
    expect(new FormData(form).get('notes')).toBe('Edited')
    container.querySelector('button')!.click()
    expect(textarea.value).toBe('')
    expect(current).toHaveBeenCalledExactlyOnceWith('')
    expect(old).toHaveBeenCalledExactlyOnceWith('Edited')
    expect(document.activeElement).toBe(textarea)
    expect(submit).not.toHaveBeenCalled()
  })

  it('honors native form reset and required, disabled, readonly and length properties', () => {
    const container = mount(<form><Textarea name="notes" defaultValue="Initial" required rows={5} minLength={2} maxLength={20} /></form>)
    const form = container.querySelector('form')!
    const textarea = container.querySelector('textarea')!
    expect(textarea.rows).toBe(5)
    expect(textarea.minLength).toBe(2)
    expect(textarea.maxLength).toBe(20)
    enter(textarea, '')
    expect(form.checkValidity()).toBe(false)
    form.reset()
    expect(textarea.value).toBe('Initial')
    expect(form.checkValidity()).toBe(true)
    root.render(<form><Textarea name="notes" value="Locked" disabled /></form>)
    root.flush()
    expect(container.querySelector('button')).toBeNull()
    expect(textarea.disabled).toBe(true)
    expect(new FormData(form).has('notes')).toBe(false)
    root.render(<form><Textarea name="notes" value="Locked" readOnly required /></form>)
    root.flush()
    expect(container.querySelector('button')).toBeNull()
    expect(textarea.readOnly).toBe(true)
    expect(new FormData(form).get('notes')).toBe('Locked')
    expect(form.checkValidity()).toBe(true)
  })

  it('ignores disabled and readonly input events and disposes its listener', () => {
    const change = vi.fn()
    const container = mount(<Textarea value="Locked" disabled onValueChange={change} />)
    const textarea = container.querySelector('textarea')!
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
    root.render(<Textarea value="Locked" readOnly onValueChange={change} />)
    root.flush()
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
    expect(change).not.toHaveBeenCalled()
    root.render(<Textarea onValueChange={change} />)
    root.flush()
    root.dispose()
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
    expect(change).not.toHaveBeenCalled()
  })

  it('keeps controlled edits and clearing pending and restores controlled values after reset', async () => {
    const change = vi.fn()
    const container = mount(<form><Textarea name="notes" value="Current" defaultValue="Initial" onValueChange={change} /></form>)
    const textarea = container.querySelector('textarea')!
    const form = container.querySelector('form')!
    enter(textarea, 'Proposed')
    expect(change).toHaveBeenCalledExactlyOnceWith('Proposed')
    expect(textarea.value).toBe('Current')
    container.querySelector('button')!.click()
    expect(change).toHaveBeenLastCalledWith('')
    expect(textarea.value).toBe('Current')
    root.render(<form><Textarea name="notes" value="Accepted" defaultValue="Initial" onValueChange={change} /></form>)
    root.flush()
    expect(textarea.value).toBe('Accepted')
    form.reset()
    await flushReset()
    expect(textarea.value).toBe('Accepted')
    expect(new FormData(form).get('notes')).toBe('Accepted')
    expect(change).toHaveBeenCalledTimes(2)
  })
})

describe('InputOTP', () => {
  it('accepts digits, rejects invalid entry, and advances focus', () => {
    const change = vi.fn()
    const container = mount(<InputOTP length={4} onValueChange={change} />)
    const inputs = [...container.querySelectorAll('input')]
    expect(inputs.map(input => input.getAttribute('aria-label'))).toEqual(['Digit 1 of 4', 'Digit 2 of 4', 'Digit 3 of 4', 'Digit 4 of 4'])
    expect(inputs[0]!.autocomplete).toBe('one-time-code')
    enter(inputs[0]!, '1')
    expect(change).toHaveBeenCalledExactlyOnceWith('1')
    expect(document.activeElement).toBe(inputs[1])
    enter(inputs[1]!, 'a')
    expect(inputs[1]!.value).toBe('')
    expect(change).toHaveBeenCalledOnce()
    enter(inputs[1]!, '2')
    expect(change).toHaveBeenLastCalledWith('12')
    expect(document.activeElement).toBe(inputs[2])
  })

  it('retains uncontrolled edits and uses only the latest handler after rerenders', () => {
    const old = vi.fn()
    const current = vi.fn()
    const container = mount(<InputOTP defaultValue="1" length={4} onValueChange={old} />)
    const inputs = [...container.querySelectorAll('input')]
    enter(inputs[1]!, '2')
    root.render(<InputOTP defaultValue="1" length={4} onValueChange={current} />)
    root.flush()
    expect(inputs.map(input => input.value)).toEqual(['1', '2', '', ''])
    enter(inputs[2]!, '3')
    expect(old).toHaveBeenCalledExactlyOnceWith('12')
    expect(current).toHaveBeenCalledExactlyOnceWith('123')
  })

  it('waits for controlled updates and preserves focus when the parent accepts a value', () => {
    const change = vi.fn()
    const container = mount(<InputOTP value="12" length={4} onValueChange={change} />)
    const inputs = [...container.querySelectorAll('input')]
    inputs[1]!.focus()
    enter(inputs[1]!, '9')
    expect(change).toHaveBeenCalledExactlyOnceWith('19')
    expect(inputs.map(input => input.value)).toEqual(['1', '2', '', ''])
    root.render(<InputOTP value="19" length={4} onValueChange={change} />)
    root.flush()
    expect(inputs.map(input => input.value)).toEqual(['1', '9', '', ''])
    expect(document.activeElement).toBe(inputs[2])
  })

  it('pastes sanitized digits, truncates excess, and focuses the next empty or final cell', () => {
    const change = vi.fn()
    const container = mount(<InputOTP length={4} onValueChange={change} />)
    const inputs = [...container.querySelectorAll('input')]
    expect(paste(inputs[0]!, '12-3').defaultPrevented).toBe(true)
    expect(inputs.map(input => input.value)).toEqual(['1', '2', '3', ''])
    expect(change).toHaveBeenCalledExactlyOnceWith('123')
    expect(document.activeElement).toBe(inputs[3])
    paste(inputs[2]!, '98 765')
    expect(inputs.map(input => input.value)).toEqual(['9', '8', '7', '6'])
    expect(change).toHaveBeenLastCalledWith('9876')
    expect(document.activeElement).toBe(inputs[3])
    paste(inputs[0]!, 'letters only')
    expect(inputs.map(input => input.value)).toEqual(['9', '8', '7', '6'])
    expect(change).toHaveBeenCalledTimes(2)
  })

  it('distributes a browser autofill code and preserves empty positions when editing later digits', () => {
    const change = vi.fn()
    const container = mount(<InputOTP length={4} onValueChange={change} />)
    const inputs = [...container.querySelectorAll('input')]
    enter(inputs[0]!, '123456')
    expect(inputs.map(input => input.value)).toEqual(['1', '2', '3', '4'])
    expect(change).toHaveBeenCalledExactlyOnceWith('1234')
    expect(document.activeElement).toBe(inputs[3])
    enter(inputs[1]!, '')
    enter(inputs[2]!, '9')
    expect(inputs.map(input => input.value)).toEqual(['1', '', '9', '4'])
    expect(change).toHaveBeenLastCalledWith('194')
  })

  it('clears the current or previous digit with Backspace without shifting later cells', () => {
    const change = vi.fn()
    const container = mount(<InputOTP defaultValue="1234" length={4} onValueChange={change} />)
    const inputs = [...container.querySelectorAll('input')]
    inputs[1]!.focus()
    expect(key(inputs[1]!, 'Backspace').defaultPrevented).toBe(true)
    expect(inputs.map(input => input.value)).toEqual(['1', '', '3', '4'])
    expect(document.activeElement).toBe(inputs[1])
    key(inputs[1]!, 'Backspace')
    expect(inputs.map(input => input.value)).toEqual(['', '', '3', '4'])
    expect(document.activeElement).toBe(inputs[0])
    root.render(<InputOTP length={4} onValueChange={change} />)
    root.flush()
    expect(inputs.map(input => input.value)).toEqual(['', '', '3', '4'])
  })

  it('moves focus with arrows and selects an existing digit', () => {
    const change = vi.fn()
    const container = mount(<InputOTP defaultValue="12" length={4} onValueChange={change} />)
    const inputs = [...container.querySelectorAll('input')]
    inputs[0]!.focus()
    expect(inputs[0]!.selectionStart).toBe(0)
    expect(inputs[0]!.selectionEnd).toBe(1)
    expect(key(inputs[0]!, 'ArrowRight').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(inputs[1])
    key(inputs[1]!, 'ArrowLeft')
    expect(document.activeElement).toBe(inputs[0])
    expect(change).not.toHaveBeenCalled()
  })

  it('uses current length and callback after resizing', () => {
    const old = vi.fn()
    const current = vi.fn()
    const container = mount(<InputOTP defaultValue="1234" length={4} onValueChange={old} />)
    const removed = container.querySelectorAll('input')[3]!
    root.render(<InputOTP length={2} onValueChange={current} />)
    root.flush()
    const inputs = [...container.querySelectorAll('input')]
    expect(inputs.map(input => input.value)).toEqual(['1', '2'])
    paste(inputs[0]!, '9876')
    expect(inputs.map(input => input.value)).toEqual(['9', '8'])
    expect(current).toHaveBeenCalledExactlyOnceWith('98')
    expect(old).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(inputs[1])
    paste(removed, '1234')
    enter(removed, '1')
    expect(current).toHaveBeenCalledOnce()
  })

  it('blocks disabled and readonly changes and releases detached cell listeners', () => {
    const change = vi.fn()
    const container = mount(<InputOTP defaultValue="12" length={4} disabled onValueChange={change} />)
    const inputs = [...container.querySelectorAll('input')]
    paste(inputs[0]!, '9876')
    key(inputs[1]!, 'Backspace')
    enter(inputs[0]!, '9')
    expect(inputs.map(input => input.value)).toEqual(['1', '2', '', ''])
    expect(change).not.toHaveBeenCalled()
    root.render(<InputOTP length={4} readOnly onValueChange={change} />)
    root.flush()
    paste(inputs[0]!, '9876')
    key(inputs[1]!, 'Backspace')
    enter(inputs[0]!, '9')
    expect(inputs.map(input => input.value)).toEqual(['1', '2', '', ''])
    expect(change).not.toHaveBeenCalled()
    root.render(<InputOTP length={4} onValueChange={change} />)
    root.flush()
    root.dispose()
    expect(paste(inputs[0]!, '9876').defaultPrevented).toBe(false)
    enter(inputs[0]!, '9')
    key(inputs[1]!, 'Backspace')
    expect(change).not.toHaveBeenCalled()
  })
})
