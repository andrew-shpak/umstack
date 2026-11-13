import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { Switch, type SwitchProps } from '../src/switch.js'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

function mount(initial: SwitchProps) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  let props = initial
  const draw = () => flushSync(() => root.render(<StrictMode><form><Switch {...props}>Notifications</Switch></form></StrictMode>))
  draw()
  cleanup = () => flushSync(() => root.unmount())
  return {
    input: container.querySelector('input')!,
    form: container.querySelector('form')!,
    update: (next: Partial<SwitchProps>) => { props = { ...props, ...next }; draw() },
  }
}

it('retains the initial uncontrolled reset default after prop updates', async () => {
  const change = vi.fn()
  const { input, form, update } = mount({ defaultChecked: true, name: 'notify', onChange: change })
  input.click()
  expect(input.checked).toBe(false)
  update({ defaultChecked: false, color: 'success' })
  expect(input.checked).toBe(false)
  form.reset(); await Promise.resolve()
  expect(input.checked).toBe(true)
  expect(new FormData(form).get('notify')).toBe('on')
  expect(change).toHaveBeenCalledOnce()
})

it('keeps readonly switches focusable and submitted without toggling or validation', () => {
  const change = vi.fn()
  const { input, form, update } = mount({ defaultChecked: true, name: 'notify', value: 'yes', readOnly: true, required: true, onChange: change })
  expect(input.disabled).toBe(false)
  input.focus()
  expect(document.activeElement).toBe(input)
  input.click()
  expect(input.checked).toBe(true)
  expect(input.required).toBe(false)
  expect(new FormData(form).getAll('notify')).toEqual(['yes'])
  expect(form.querySelector('input[type="hidden"]')).toBeNull()
  expect(change).not.toHaveBeenCalled()
  update({ disabled: true })
  expect(new FormData(form).has('notify')).toBe(false)
})

it('submits the current uncontrolled value when switched to readonly', () => {
  const { input, form, update } = mount({ defaultChecked: true, name: 'notify' })
  input.click()
  update({ readOnly: true })
  expect(input.checked).toBe(false)
  expect(new FormData(form).has('notify')).toBe(false)
  expect(form.checkValidity()).toBe(true)
})

it('delivers current native form data and restores rejected controlled requests', async () => {
  const seen: unknown[] = []
  const { input, form, update } = mount({ checked: true, name: 'notify', onChange: event => {
    seen.push([event.currentTarget.checked, new FormData(form).get('notify')])
  } })
  input.click()
  expect(seen).toEqual([[false, null]])
  expect(input.checked).toBe(true)
  update({ onChange: event => update({ checked: event.currentTarget.checked }) })
  input.click()
  expect(input.checked).toBe(false)
  update({ checked: true })
  form.reset(); await Promise.resolve()
  expect(input.checked).toBe(true)
})

it('honors canceled resets and disabled activation', async () => {
  const change = vi.fn()
  const { input, form, update } = mount({ defaultChecked: true, name: 'notify', onChange: change })
  input.click()
  form.addEventListener('reset', event => event.preventDefault())
  form.reset(); await Promise.resolve()
  expect(input.checked).toBe(false)
  update({ disabled: true })
  input.click()
  expect(change).toHaveBeenCalledOnce()
  expect(new FormData(form).has('notify')).toBe(false)
})

it('forwards descriptions and label refs and disposes queued reset work', async () => {
  const reference = vi.fn()
  const { input, form, update } = mount({ checked: true, ref: reference, 'aria-describedby': 'help', onChange: () => {} })
  expect(reference.mock.calls.at(-1)?.[0]).toBe(form.querySelector('label'))
  expect(input.getAttribute('aria-describedby')).toBe('help')
  update({ 'aria-describedby': 'updated-help' })
  expect(input.getAttribute('aria-describedby')).toBe('updated-help')
  form.reset()
  cleanup(); cleanup = () => {}
  input.checked = false
  await Promise.resolve()
  expect(input.checked).toBe(false)
})
