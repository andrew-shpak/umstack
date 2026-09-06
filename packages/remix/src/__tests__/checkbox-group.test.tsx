import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Checkbox } from '../checkbox.js'
import { CheckboxGroup } from '../checkbox-group.js'
import type { CheckboxGroupProps } from '../checkbox-group.js'
import { Form } from '../form.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })
function view(props: CheckboxGroupProps = {}) {
  return <form><CheckboxGroup label="Options" name="choices" {...props}>
    <Checkbox value="a">Alpha</Checkbox><Checkbox value="b">Beta</Checkbox>
    <Checkbox value="c" disabled>Gamma</Checkbox>
  </CheckboxGroup></form>
}
function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return { container, inputs: [...container.querySelectorAll('input')], form: container.querySelector('form')! }
}
async function flushReset() { await new Promise<void>(resolve => queueMicrotask(resolve)); root.flush() }

describe('CheckboxGroup', () => {
  it('selects multiple values and submits native form data using the latest callback', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { inputs, form } = mount(view({ defaultValue: ['a'], onValueChange: first }))
    inputs[1]!.click()
    root.flush()
    expect(first).toHaveBeenCalledExactlyOnceWith(['a', 'b'])
    expect(new FormData(form).getAll('choices')).toEqual(['a', 'b'])
    root.render(view({ onValueChange: second }))
    inputs[0]!.click()
    root.flush()
    expect(second).toHaveBeenCalledExactlyOnceWith(['b'])
    expect(new FormData(form).getAll('choices')).toEqual(['b'])
    inputs[2]!.click()
    expect(second).toHaveBeenCalledOnce()
  })

  it('waits for controlled values, handles dynamic children, and retains focus', () => {
    const change = vi.fn()
    const { inputs, container } = mount(view({ value: ['a'], onValueChange: change }))
    inputs[1]!.focus()
    inputs[1]!.click()
    root.flush()
    expect(change).toHaveBeenCalledExactlyOnceWith(['a', 'b'])
    expect(inputs.map(input => input.checked)).toEqual([true, false, false])
    root.render(view({ value: ['b'], onValueChange: change, color: 'success', orientation: 'horizontal' }))
    root.flush()
    expect(inputs.map(input => input.checked)).toEqual([false, true, false])
    expect(document.activeElement).toBe(inputs[1])
    expect(container.querySelector('label')!.dataset.color).toBe('success')
    root.render(<form><CheckboxGroup value={['d']} name="choices"><Checkbox value="d">Delta</Checkbox></CheckboxGroup></form>)
    root.flush()
    expect(new FormData(container.querySelector('form')!).getAll('choices')).toEqual(['d'])
  })

  it('reports native group validation after submit and clears it after correction', () => {
    const { container, inputs, form } = mount(view({ required: true, description: 'Pick a favorite' }))
    expect(container.querySelector('.checkbox-group-helper')!.textContent).toBe('Pick a favorite')
    expect(form.checkValidity()).toBe(false)
    root.flush()
    const helper = container.querySelector('.checkbox-group-helper')!
    expect(helper.textContent).toBe('Select at least one option.')
    expect(inputs[0]!.getAttribute('aria-describedby')).toBe(helper.id)
    expect(inputs[0]!.getAttribute('aria-invalid')).toBe('true')
    inputs[1]!.click()
    root.flush()
    expect(form.checkValidity()).toBe(true)
    expect(inputs.every(input => !input.required)).toBe(true)
    expect(helper.textContent).toBe('Pick a favorite')
    root.render(view({ required: true, validate: values => values.length < 2 ? 'Choose two.' : undefined }))
    root.flush()
    expect(form.checkValidity()).toBe(false)
    inputs[0]!.click()
    root.flush()
    expect(form.checkValidity()).toBe(true)
  })

  it('restores defaults on reset without changes and honors a cancelled reset', async () => {
    const change = vi.fn()
    const { inputs, form } = mount(view({ defaultValue: ['b'], required: true, onValueChange: change }))
    inputs[1]!.click()
    root.flush()
    form.checkValidity()
    root.flush()
    form.reset()
    await flushReset()
    expect(inputs.map(input => input.checked)).toEqual([false, true, false])
    expect(form.checkValidity()).toBe(true)
    expect(change).toHaveBeenCalledOnce()
    inputs[0]!.click()
    root.flush()
    form.addEventListener('reset', event => event.preventDefault(), { once: true })
    form.reset()
    await flushReset()
    expect(new FormData(form).getAll('choices')).toEqual(['a', 'b'])
  })

  it('restores controlled values on form reset', async () => {
    const { inputs, form } = mount(view({ value: ['a'], defaultValue: ['b'] }))
    form.reset()
    await flushReset()
    expect(inputs.map(input => input.checked)).toEqual([true, false, false])
  })

  it('supports ARIA validation, readonly state, and changing group disabled state', () => {
    const { inputs, form } = mount(view({ required: true, validationBehavior: 'aria' }))
    expect(form.checkValidity()).toBe(true)
    expect(inputs[0]!.getAttribute('aria-required')).toBe('true')
    expect(inputs[0]!.getAttribute('aria-invalid')).toBe('true')
    root.render(view({ required: true, readOnly: true }))
    root.flush()
    inputs[0]!.click()
    expect(inputs[0]!.checked).toBe(false)
    expect(form.checkValidity()).toBe(true)
    root.render(view({ disabled: true }))
    root.flush()
    expect(inputs.every(input => input.disabled)).toBe(true)
    root.render(view())
    root.flush()
    expect(inputs.map(input => input.disabled)).toEqual([false, false, true])
  })

  it('inherits ARIA validation from Form', () => {
    const { form, inputs } = mount(<Form setup={{ validationBehavior: 'aria' }}>
      <CheckboxGroup required label="Options"><Checkbox value="a">Alpha</Checkbox></CheckboxGroup>
    </Form>)
    root.flush()
    expect(inputs[0]!.required).toBe(false)
    expect(inputs[0]!.getAttribute('aria-required')).toBe('true')
    expect(form.checkValidity()).toBe(true)
  })
})

describe('Checkbox', () => {
  it('keeps uncontrolled values on rerender and applies indeterminate updates', () => {
    const change = vi.fn()
    const { inputs } = mount(<Checkbox defaultChecked onValueChange={change}>Alpha</Checkbox>)
    inputs[0]!.click()
    expect(change).toHaveBeenCalledExactlyOnceWith(false)
    root.render(<Checkbox defaultChecked indeterminate>Alpha</Checkbox>)
    root.flush()
    expect(inputs[0]!.checked).toBe(false)
    expect(inputs[0]!.indeterminate).toBe(true)
    inputs[0]!.click()
    expect(inputs[0]!.checked).toBe(true)
    expect(inputs[0]!.indeterminate).toBe(true)
    expect(inputs[0]!.getAttribute('aria-checked')).toBe('mixed')
    root.render(<Checkbox defaultChecked>Alpha</Checkbox>)
    root.flush()
    expect(inputs[0]!.indeterminate).toBe(false)
  })
  it('keeps readonly controls immutable and controlled changes pending', () => {
    const change = vi.fn()
    const { inputs } = mount(<Checkbox checked readOnly onValueChange={change}>Alpha</Checkbox>)
    inputs[0]!.click()
    expect(inputs[0]!.checked).toBe(true)
    expect(change).not.toHaveBeenCalled()
    root.render(<Checkbox checked onValueChange={change}>Alpha</Checkbox>)
    inputs[0]!.click()
    expect(change).toHaveBeenCalledExactlyOnceWith(false)
    expect(inputs[0]!.checked).toBe(true)
  })
})
