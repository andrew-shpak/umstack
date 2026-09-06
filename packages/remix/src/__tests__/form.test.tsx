import { createRoot, on } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Form } from '../form.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })
describe('Form', () => {
  it('uses native validation and forwards submit events through mixins', () => {
    const container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    const submit = vi.fn((event: Event) => event.preventDefault())
    root.render(<Form mix={[on<HTMLFormElement>('submit', submit)]}><input name="email" required /><button type="submit">Save</button></Form>)
    const form = container.querySelector('form')!
    expect(form.noValidate).toBe(false)
    form.requestSubmit()
    expect(submit).not.toHaveBeenCalled()
    form.querySelector('input')!.value = 'valid'
    form.requestSubmit()
    expect(submit).toHaveBeenCalledOnce()
  })
  it('supports inline forms with ARIA validation', () => {
    const container = document.createElement('div')
    root = createRoot(container)
    root.render(<Form setup={{ validationBehavior: 'aria', inline: true }}><input required /></Form>)
    expect(container.querySelector('form')!.noValidate).toBe(true)
    expect(container.querySelector('form')!.dataset.inline).toBe('true')
  })
})
