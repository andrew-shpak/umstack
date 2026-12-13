import { createSignal, flush } from 'solid-js'
import { render } from '@solidjs/web'
import { afterEach, expect, it, vi } from 'vitest'
import { Switch, type SwitchProps } from '../src/switch.js'

let cleanup = () => {}
afterEach(() => { cleanup(); vi.useRealTimers(); document.body.replaceChildren() })

function mount(initial: SwitchProps) {
  const container = document.createElement('div')
  document.body.append(container)
  const [props, setProps] = createSignal(initial)
  cleanup = render(() => <form><Switch {...props()}>Notifications</Switch></form>, container)
  return {
    input: container.querySelector('input')!,
    form: container.querySelector('form')!,
    update(next: Partial<SwitchProps>) {
      setProps(previous => ({ ...previous, ...next }))
      flush()
    },
  }
}

it('applies defaultChecked and retains the initial reset default after prop updates', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const change = vi.fn()
  const { input, form, update } = mount({ defaultChecked: true, name: 'notify', onChange: change })
  expect(input.checked).toBe(true)
  expect(new FormData(form).get('notify')).toBe('on')
  input.click()
  expect(input.checked).toBe(false)
  update({ defaultChecked: false, color: 'success' })
  expect(input.checked).toBe(false)
  form.reset(); vi.runAllTimers()
  expect(input.checked).toBe(true)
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
})

it('delivers current native form data and restores rejected controlled requests', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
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
  form.reset(); vi.runAllTimers()
  expect(input.checked).toBe(true)
})

it('honors canceled resets and ignores synthetic disabled changes', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const change = vi.fn()
  const { input, form, update } = mount({ defaultChecked: true, name: 'notify', onChange: change })
  input.click()
  form.addEventListener('reset', event => event.preventDefault())
  form.reset(); vi.runAllTimers()
  expect(input.checked).toBe(false)
  update({ disabled: true })
  input.checked = true
  input.dispatchEvent(new Event('change', { bubbles: true }))
  expect(input.checked).toBe(false)
  expect(change).toHaveBeenCalledOnce()
  expect(new FormData(form).has('notify')).toBe(false)
})

it('supports current bound handlers, descriptions, and reset cleanup', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const seen: unknown[] = []
  const native = (data: string, event: Event & { currentTarget: HTMLInputElement }) => seen.push([data, event.currentTarget.checked])
  const { input, form, update } = mount({ checked: true, onChange: [native, 'first'], 'aria-describedby': 'help' })
  input.click()
  update({ onChange: [native, 'second'], 'aria-describedby': 'updated-help' })
  input.click()
  expect(seen).toEqual([['first', false], ['second', false]])
  expect(input.getAttribute('aria-describedby')).toBe('updated-help')
  form.reset()
  cleanup(); cleanup = () => {}
  input.checked = false
  vi.runAllTimers()
  expect(input.checked).toBe(false)
})
