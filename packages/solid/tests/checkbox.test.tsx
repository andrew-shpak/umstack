import { createSignal, flush, onCleanup } from 'solid-js'
import { render } from '@solidjs/web'
import { afterEach, expect, it, vi } from 'vitest'
import { Checkbox } from '../src/checkbox.js'
import type { CheckboxProps } from '../src/checkbox.js'

let cleanup = () => {}
afterEach(() => { cleanup(); vi.useRealTimers(); document.body.replaceChildren() })
function mount(initial: CheckboxProps) {
  const container = document.createElement('div'); document.body.append(container)
  const [props, setProps] = createSignal(initial)
  cleanup = render(() => <form><Checkbox {...props()} icon={<span>Custom icon</span>}>Accept</Checkbox></form>, container)
  return { container, input: container.querySelector('input')!, form: container.querySelector('form')!, update(next: Partial<CheckboxProps>) {
    setProps(previous => ({ ...previous, ...next }))
    flush()
  } }
}

it('preserves uncontrolled state and initial reset defaults through updated props', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const change = vi.fn()
  const { input, form, update } = mount({ defaultChecked: true, name: 'accepted', onValueChange: change })
  expect(new FormData(form).get('accepted')).toBe('on')
  input.click()
  expect(input.checked).toBe(false)
  update({ defaultChecked: false, color: 'success' })
  form.reset(); vi.runAllTimers()
  expect(input.checked).toBe(true)
  expect(change).toHaveBeenCalledExactlyOnceWith(false)
})

it('restores rejected controlled toggles and uses the current owner callback', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const change = vi.fn()
  const { input, form, update } = mount({ checked: true, onValueChange: change })
  input.click()
  expect(input.checked).toBe(true)
  expect(change).toHaveBeenCalledExactlyOnceWith(false)
  update({ onValueChange: checked => update({ checked }) })
  input.click()
  expect(input.checked).toBe(false)
  update({ checked: true })
  form.reset(); vi.runAllTimers()
  expect(input.checked).toBe(true)
})

it('guards readonly activation and keeps mixed state, custom content, and native references current', () => {
  const change = vi.fn(), reference = vi.fn()
  const { input, container, update } = mount({ defaultChecked: true, indeterminate: true, readOnly: true, required: true, onValueChange: change, ref: reference })
  input.click()
  expect(input.checked).toBe(true)
  expect(input.indeterminate).toBe(true)
  expect(input.required).toBe(false)
  expect(change).not.toHaveBeenCalled()
  expect(reference).toHaveBeenCalledExactlyOnceWith(input)
  expect(container.querySelector('.checkbox-icon')?.textContent).toBe('Custom icon')
  update({ readOnly: false, indeterminate: false })
  expect(input.indeterminate).toBe(false)
  input.click()
  expect(input.checked).toBe(false)
  expect(change).toHaveBeenCalledExactlyOnceWith(false)
  expect(container.querySelector('input')).toBe(input)
})

it('supports bound native change handlers and cancellation before activation', () => {
  const seen: unknown[] = []
  const native = (data: string, event: Event & { currentTarget: HTMLInputElement }) => seen.push([data, event.currentTarget.checked])
  const { input, update } = mount({ checked: true, onChange: [native, 'first'] })
  input.click()
  expect(seen).toEqual([['first', false]])
  expect(input.checked).toBe(true)
  update({ onChange: [native, 'second'], onClick: event => event.preventDefault() })
  input.click()
  expect(input.checked).toBe(true)
  expect(seen).toHaveLength(1)
  update({ onClick: undefined })
  input.click()
  expect(seen).toEqual([['first', false], ['second', false]])
})

it('honors cancelled resets and ignores synthetic changes while disabled', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const change = vi.fn()
  const { input, form, update } = mount({ defaultChecked: true, name: 'accepted', onValueChange: change })
  input.click()
  form.addEventListener('reset', event => event.preventDefault())
  form.reset(); vi.runAllTimers()
  expect(input.checked).toBe(false)
  update({ disabled: true })
  input.checked = true
  input.dispatchEvent(new Event('change', { bubbles: true }))
  expect(input.checked).toBe(false)
  expect(new FormData(form).has('accepted')).toBe(false)
  expect(change).toHaveBeenCalledOnce()
})

it('mounts custom label components once and disposes their resources', () => {
  const mounted = vi.fn(), disposed = vi.fn()
  function Label() { mounted(); onCleanup(disposed); return <strong>Custom label</strong> }
  const container = document.createElement('div'); document.body.append(container)
  cleanup = render(() => <Checkbox><Label /></Checkbox>, container)
  expect(mounted).toHaveBeenCalledOnce()
  expect(container.querySelector('.checkbox-label')?.textContent).toBe('Custom label')
  cleanup(); cleanup = () => {}
  expect(disposed).toHaveBeenCalledOnce()
})
