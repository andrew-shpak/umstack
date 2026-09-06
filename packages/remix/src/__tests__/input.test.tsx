import { createRoot } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Input } from '../input.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })
function mount() {
  const c = document.createElement('div')
  document.body.append(c)
  root = createRoot(c)
  return c
}

describe('Input', () => {
  it('associates the label and helper with the input and updates validation state', () => {
    const c = mount()
    root.render(<Input label="Email" description="Use your work address" validationState="warning" />)
    const input = c.querySelector('input')!
    expect(c.querySelector('label')!.htmlFor).toBe(input.id)
    expect(c.querySelector(`#${input.getAttribute('aria-describedby')}`)!.textContent).toBe('Use your work address')
    expect(input.hasAttribute('aria-invalid')).toBe(false)
    root.render(<Input label="Email" validationState="valid" errorMessage="Invalid address" />)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(c.querySelector('[data-validation-state]')!.getAttribute('data-validation-state')).toBe('invalid')
  })
  it('calls the latest handler once after rerendering and clears the input', () => {
    const c = mount()
    const old = vi.fn()
    const current = vi.fn()
    root.render(<Input label="Email" onValueChange={old} />)
    root.render(<Input label="Email" onValueChange={current} />)
    const input = c.querySelector('input')!
    input.value = 'typed'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    expect(current).toHaveBeenCalledExactlyOnceWith('typed')
    expect(old).not.toHaveBeenCalled()
    c.querySelector('button')!.click()
    expect(input.value).toBe('')
    expect(current).toHaveBeenLastCalledWith('')
    expect(document.activeElement).toBe(input)
  })
  it('prevents clearing disabled and read-only fields', () => {
    const c = mount()
    root.render(<Input disabled value="locked" />)
    expect(c.querySelector('button')).toBeNull()
    expect(c.querySelector('input')!.disabled).toBe(true)
    root.render(<Input readOnly value="locked" />)
    expect(c.querySelector('button')).toBeNull()
    expect(c.querySelector('input')!.readOnly).toBe(true)
  })
})
