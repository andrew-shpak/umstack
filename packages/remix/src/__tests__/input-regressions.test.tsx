import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Input } from '../input.js'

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

function enter(input: HTMLInputElement, value: string) {
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
  root.flush()
}

const flushReset = () => new Promise<void>(resolve => setTimeout(resolve, 0))

describe('Input lifecycle regressions', () => {
  it('supports uncontrolled defaultValue, preserves edits on rerender and honors native reset', () => {
    const container = mount(<form><Input name="query" defaultValue="Initial" /></form>)
    const form = container.querySelector('form')!
    const input = container.querySelector('input')!
    expect(input.value).toBe('Initial')
    enter(input, 'Edited')
    root.render(<form><Input name="query" defaultValue="Initial" errorMessage="Try again" /></form>)
    root.flush()
    expect(input.value).toBe('Edited')
    form.reset()
    expect(input.value).toBe('Initial')
    expect(new FormData(form).get('query')).toBe('Initial')
  })

  it('keeps controlled edits and clearing pending and restores the controlled value after reset', async () => {
    const change = vi.fn()
    const container = mount(<form><Input name="query" value="Current" defaultValue="Initial" onValueChange={change} /></form>)
    const form = container.querySelector('form')!
    const input = container.querySelector('input')!
    enter(input, 'Proposed')
    expect(change).toHaveBeenCalledExactlyOnceWith('Proposed')
    expect(input.value).toBe('Current')
    container.querySelector('button')!.click()
    expect(change).toHaveBeenLastCalledWith('')
    expect(input.value).toBe('Current')
    root.render(<form><Input name="query" value="Accepted" defaultValue="Initial" onValueChange={change} /></form>)
    root.flush()
    expect(input.value).toBe('Accepted')
    form.reset()
    await flushReset()
    expect(input.value).toBe('Accepted')
    expect(new FormData(form).get('query')).toBe('Accepted')
  })

  it('ignores disabled and readonly input events and releases its listener on disposal', () => {
    const change = vi.fn()
    const container = mount(<Input value="Locked" disabled onValueChange={change} />)
    const input = container.querySelector('input')!
    input.dispatchEvent(new Event('input', { bubbles: true }))
    root.render(<Input value="Locked" readOnly onValueChange={change} />)
    root.flush()
    input.dispatchEvent(new Event('input', { bubbles: true }))
    expect(change).not.toHaveBeenCalled()
    root.render(<Input onValueChange={change} />)
    root.flush()
    root.dispose()
    input.dispatchEvent(new Event('input', { bubbles: true }))
    expect(change).not.toHaveBeenCalled()
  })

  it('clears without submitting the surrounding form', () => {
    const submit = vi.fn((event: Event) => event.preventDefault())
    const container = mount(<form><Input name="query" defaultValue="Text" /></form>)
    container.querySelector('form')!.addEventListener('submit', submit)
    container.querySelector('button')!.click()
    expect(container.querySelector('input')!.value).toBe('')
    expect(submit).not.toHaveBeenCalled()
  })
})
