import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmCheckbox } from '../elements/um-checkbox.js'
import { UmCheckboxGroup } from '../elements/um-checkbox-group.js'
import { UmForm } from '../elements/um-form.js'

beforeAll(() => {
  if (!customElements.get('um-checkbox')) customElements.define('um-checkbox', UmCheckbox)
  if (!customElements.get('um-checkbox-group')) customElements.define('um-checkbox-group', UmCheckboxGroup)
  if (!customElements.get('um-form')) customElements.define('um-form', UmForm)
})
afterEach(() => document.body.replaceChildren())
function mount(attributes = '', children = '<um-checkbox value="a">Alpha</um-checkbox><um-checkbox value="b">Beta</um-checkbox>') {
  document.body.innerHTML = `<form><um-checkbox-group label="Options" name="choices" ${attributes}>${children}</um-checkbox-group></form>`
  const group = document.querySelector<UmCheckboxGroup>('um-checkbox-group')!
  const form = document.querySelector('form')!
  const inputs = [...group.querySelectorAll('input')]
  return { group, form, inputs }
}
async function flush() { await new Promise<void>(resolve => queueMicrotask(resolve)) }

describe('UmCheckboxGroup', () => {
  it('selects multiple values, emits one group event, and submits repeated names', () => {
    const { group, form, inputs } = mount(`default-value='["b"]'`)
    const change = vi.fn()
    group.addEventListener('um-change', change)
    inputs[0]!.click()
    expect(group.value).toEqual(['b', 'a'])
    expect(change).toHaveBeenCalledOnce()
    expect((change.mock.calls[0]![0] as CustomEvent).detail).toEqual({ value: ['b', 'a'] })
    expect(new FormData(form).getAll('choices')).toEqual(['a', 'b'])
    group.value = ['a']
    expect(inputs.map(input => input.checked)).toEqual([true, false])
    expect(change).toHaveBeenCalledOnce()
  })

  it('requires at least one selection and exposes associated errors only after validation', () => {
    const { group, form, inputs } = mount('required description="Pick your favorites"')
    expect(inputs.every(input => input.required)).toBe(true)
    expect(group.querySelector('.checkbox-group-helper')!.textContent).toBe('Pick your favorites')
    expect(form.checkValidity()).toBe(false)
    expect(inputs.every(input => input.getAttribute('aria-invalid') === 'true')).toBe(true)
    const helper = group.querySelector('.checkbox-group-helper')!
    expect(helper.textContent).toBe('Select at least one option.')
    expect(inputs[0]!.getAttribute('aria-describedby')).toBe(helper.id)
    inputs[1]!.click()
    expect(form.checkValidity()).toBe(true)
    expect(inputs.every(input => !input.required && !input.hasAttribute('aria-invalid'))).toBe(true)
    expect(helper.textContent).toBe('Pick your favorites')
  })

  it('preserves individually required/disabled children and supports custom validation', () => {
    const { group, form, inputs } = mount('required', '<um-checkbox value="a" required>Alpha</um-checkbox><um-checkbox value="b">Beta</um-checkbox><um-checkbox value="c" disabled>Gamma</um-checkbox>')
    inputs[1]!.click()
    expect(inputs[0]!.required).toBe(true)
    expect(inputs[1]!.required).toBe(false)
    expect(form.checkValidity()).toBe(false)
    group.validate = values => values.length < 2 ? 'Pick two options.' : undefined
    expect(inputs[0]!.validationMessage).toBe('Pick two options.')
    inputs[0]!.click()
    expect(form.checkValidity()).toBe(true)
    inputs[2]!.click()
    expect(group.value).toEqual(['b', 'a'])
    group.setAttribute('disabled', '')
    expect(inputs.every(input => input.disabled)).toBe(true)
    group.removeAttribute('disabled')
    expect(inputs.map(input => input.disabled)).toEqual([false, false, true])
  })

  it('resets defaults and validation without emitting changes, and honors cancelled resets', async () => {
    const { group, form, inputs } = mount(`default-value='["a"]' required`)
    const change = vi.fn()
    group.addEventListener('um-change', change)
    inputs[0]!.click()
    form.checkValidity()
    expect(group.state.invalid).toBe(true)
    form.reset()
    await flush()
    expect(inputs.map(input => input.checked)).toEqual([true, false])
    expect(group.state.invalid).toBe(false)
    expect(change).toHaveBeenCalledOnce()
    group.value = ['b']
    form.addEventListener('reset', event => event.preventDefault(), { once: true })
    form.reset()
    await flush()
    expect(group.value).toEqual(['b'])
    expect(inputs.map(input => input.checked)).toEqual([false, true])
  })

  it('keeps readonly controls focusable and immutable, and inherits ARIA form validation', async () => {
    const { group, form, inputs } = mount('readonly required')
    inputs[0]!.focus()
    inputs[0]!.click()
    expect(document.activeElement).toBe(inputs[0])
    expect(group.value).toEqual([])
    expect(form.checkValidity()).toBe(true)
    group.removeAttribute('readonly')
    form.noValidate = true
    await flush()
    expect(group.state.invalid).toBe(true)
    expect(inputs[0]!.getAttribute('aria-required')).toBe('true')
    expect(form.checkValidity()).toBe(true)
  })

  it('preserves nodes, focus, values, and custom labels through props, reconnect, and dynamic children', async () => {
    const { group, form, inputs } = mount('', '<um-checkbox value="a"><strong>Alpha</strong></um-checkbox><um-checkbox value="b">Beta</um-checkbox>')
    inputs[0]!.click()
    inputs[0]!.focus()
    group.setAttribute('orientation', 'horizontal')
    group.setAttribute('color', 'success')
    expect(document.activeElement).toBe(inputs[0])
    expect(group.querySelector('strong')!.textContent).toBe('Alpha')
    expect(group.querySelector('label')!.dataset.color).toBe('success')
    group.remove()
    form.append(group)
    expect(group.querySelector('input')).toBe(inputs[0])
    expect(inputs[0]!.checked).toBe(true)
    group.insertAdjacentHTML('beforeend', '<um-checkbox value="c">Gamma</um-checkbox>')
    await flush()
    expect(group.querySelector('.checkbox-group-options um-checkbox[value="c"]')).not.toBeNull()
    group.value = ['c']
    expect(new FormData(form).getAll('choices')).toEqual(['c'])
    const change = vi.fn()
    group.addEventListener('um-change', change)
    inputs[1]!.click()
    expect(change).toHaveBeenCalledOnce()
  })

  it('accepts value properties before connection and initializes inside um-form', async () => {
    const group = document.createElement('um-checkbox-group') as UmCheckboxGroup
    group.innerHTML = '<um-checkbox value="a">Alpha</um-checkbox>'
    group.value = ['a']
    const form = document.createElement('um-form') as UmForm
    form.setAttribute('validation-behavior', 'aria')
    form.append(group)
    document.body.append(form)
    await flush()
    expect(group.querySelector('input')!.checked).toBe(true)
    group.value = []
    group.setAttribute('required', '')
    expect(group.state.invalid).toBe(true)
    expect(form.form!.checkValidity()).toBe(true)
  })
})
