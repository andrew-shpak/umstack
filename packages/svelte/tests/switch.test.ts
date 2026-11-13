import { flushSync, mount, tick, unmount, type ComponentProps } from 'svelte'
import { afterEach, expect, it, vi } from 'vitest'
import Switch from '../src/Switch.svelte'
import Harness from './SwitchHarness.svelte'

type SwitchProps = ComponentProps<typeof Switch>
let cleanup = async () => {}
const flush = async () => { flushSync(); await tick(); flushSync(); await tick() }
afterEach(async () => { await cleanup(); document.body.replaceChildren() })

async function setup(initial: SwitchProps = {}) {
  const container = document.createElement('div')
  document.body.append(container)
  const app = mount(Harness, { target: container, props: { initial } })
  cleanup = () => unmount(app)
  await flush()
  return { container, input: container.querySelector('input')!, form: container.querySelector('form')!, app }
}

it('supports undefined bind initialization and bidirectional checked updates', async () => {
  const { app, input } = await setup()
  expect(app.getChecked()).toBe(false)
  input.click()
  await flush()
  expect(app.getChecked()).toBe(true)
  app.setChecked(false)
  await flush()
  expect(input.checked).toBe(false)
})

it('resets both native selection and its binding to the initial default', async () => {
  const change = vi.fn()
  const { app, input, form } = await setup({ defaultChecked: true, name: 'updates', onValueChange: change })
  expect(app.getChecked()).toBe(true)
  input.click()
  await flush()
  app.update({ defaultChecked: false, color: 'success' })
  await flush()
  expect(input.checked).toBe(false)
  change.mockClear()
  form.reset()
  await flush()
  expect(input.checked).toBe(true)
  expect(app.getChecked()).toBe(true)
  expect(new FormData(form).getAll('updates')).toEqual(['on'])
  expect(change).not.toHaveBeenCalled()
})

it('respects canceled form resets', async () => {
  const { app, input, form } = await setup({ defaultChecked: true })
  input.click()
  await flush()
  form.addEventListener('reset', event => event.preventDefault(), { once: true })
  form.reset()
  await flush()
  expect(app.getChecked()).toBe(false)
  expect(input.checked).toBe(false)
})

it('synchronizes native form data before current change callbacks', async () => {
  let form: HTMLFormElement
  const observed: Array<[boolean, FormDataEntryValue[]]> = []
  const { input, form: mountedForm, app } = await setup({ name: 'updates', value: 'yes', onValueChange: checked => observed.push([checked, new FormData(form).getAll('updates')]) })
  form = mountedForm
  input.click()
  expect(observed).toEqual([[true, ['yes']]])
  const replacement = vi.fn()
  app.update({ onValueChange: replacement })
  await flush()
  input.click()
  expect(replacement).toHaveBeenCalledExactlyOnceWith(false)
})

it('keeps readonly switches focusable and submittable, then excludes disabled switches', async () => {
  const change = vi.fn()
  const { input, form, app, container } = await setup({ defaultChecked: true, name: 'updates', value: 'yes', readOnly: true, required: true, ariaDescribedby: 'help', onValueChange: change })
  input.focus()
  expect(document.activeElement).toBe(input)
  expect(input.disabled).toBe(false)
  expect(input.required).toBe(false)
  expect(input.getAttribute('aria-describedby')).toBe('help')
  input.click()
  expect(input.checked).toBe(true)
  expect(change).not.toHaveBeenCalled()
  expect(new FormData(form).getAll('updates')).toEqual(['yes'])
  expect(container.querySelector('input[type=hidden]')).toBeNull()
  app.update({ disabled: true })
  await flush()
  expect(new FormData(form).has('updates')).toBe(false)
})

it('does not validate unchecked readonly switches or accept synthetic changes', async () => {
  const change = vi.fn()
  const { input, form, app } = await setup({ readOnly: true, required: true, onValueChange: change })
  expect(form.checkValidity()).toBe(true)
  input.checked = true
  input.dispatchEvent(new Event('change', { bubbles: true }))
  expect(input.checked).toBe(false)
  expect(change).not.toHaveBeenCalled()
  app.update({ readOnly: false })
  await flush()
  expect(form.checkValidity()).toBe(false)
})

it('honors explicit initial checked state before the reset default', async () => {
  const { app, input, form } = await setup({ checked: false, defaultChecked: true })
  expect(app.getChecked()).toBe(false)
  expect(input.checked).toBe(false)
  form.reset()
  await flush()
  expect(input.checked).toBe(true)
  expect(app.getChecked()).toBe(true)
})
