import { createRoot } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Switch } from '../switch.js'

let root: ReturnType<typeof createRoot> | undefined
afterEach(() => { root?.dispose(); root = undefined; document.body.replaceChildren() })

function mount() {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  return container
}

describe('Switch native form contract', () => {
  it('keeps readonly focusable and submitted, exempts required, and excludes disabled fields', () => {
    const container = mount()
    const changed = vi.fn()
    root!.render(<form><Switch name="setting" defaultChecked readOnly required aria-describedby="help" onValueChange={changed}>Setting</Switch><p id="help">Managed setting</p></form>)
    const input = container.querySelector('input')!
    const form = container.querySelector('form')!
    input.focus()
    expect(document.activeElement).toBe(input)
    expect(input.disabled).toBe(false)
    expect(input.required).toBe(false)
    expect(input.getAttribute('aria-describedby')).toBe('help')
    input.click()
    expect(input.checked).toBe(true)
    expect(new FormData(form).get('setting')).toBe('on')
    expect(changed).not.toHaveBeenCalled()
    root!.render(<form><Switch name="setting" checked readOnly disabled /></form>)
    expect(new FormData(container.querySelector('form')!).has('setting')).toBe(false)
  })

  it('restores initial defaults after native reset without emitting a user change', async () => {
    const container = mount()
    const changed = vi.fn()
    root!.render(<form><Switch name="setting" defaultChecked onValueChange={changed} /></form>)
    const form = container.querySelector('form')!
    const input = form.querySelector('input')!
    input.click()
    root!.flush()
    expect(input.checked).toBe(false)
    form.reset()
    await Promise.resolve()
    root!.flush()
    expect(input.checked).toBe(true)
    expect(new FormData(form).get('setting')).toBe('on')
    expect(changed).toHaveBeenCalledExactlyOnceWith(false)
    form.addEventListener('reset', event => event.preventDefault(), { once: true })
    input.click()
    root!.flush()
    form.reset()
    await Promise.resolve()
    root!.flush()
    expect(input.checked).toBe(false)
  })

  it('synchronizes accepted state before callbacks read FormData and validity', () => {
    const container = mount()
    const snapshots: [boolean, FormDataEntryValue | null, boolean][] = []
    const onValueChange = (next: boolean) => {
      const form = container.querySelector('form')!
      snapshots.push([next, new FormData(form).get('setting'), form.checkValidity()])
    }
    root!.render(<form><Switch name="setting" checked={false} required onValueChange={onValueChange} /></form>)
    const input = container.querySelector('input')!
    input.click()
    expect(snapshots).toEqual([[true, null, false]])
    expect(input.checked).toBe(false)
    root!.render(<form><Switch name="setting" required onValueChange={onValueChange} /></form>)
    input.click()
    expect(snapshots[1]).toEqual([true, 'on', true])
  })
})
