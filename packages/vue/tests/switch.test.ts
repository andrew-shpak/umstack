import { createApp, h, nextTick, shallowReactive } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import Switch from '../src/Switch.vue'

type SwitchProps = InstanceType<typeof Switch>['$props']
let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

async function mount(initial: SwitchProps = {}) {
  const props = shallowReactive({ ...initial })
  const container = document.createElement('div')
  document.body.append(container)
  const app = createApp({ render: () => h('form', [h(Switch, props, { default: () => 'Updates' })]) })
  app.mount(container)
  cleanup = () => app.unmount()
  await nextTick()
  const input = container.querySelector('input')!
  const form = container.querySelector('form')!
  return { container, props, input, form, update: async (next: Partial<SwitchProps>) => { Object.assign(props, next); await nextTick() } }
}

it('supports default selection and restores the initial default on native form reset', async () => {
  const { input, form, update } = await mount({ name: 'updates', defaultChecked: true })
  expect(input.checked).toBe(true)
  input.click()
  await nextTick()
  await update({ defaultChecked: false, color: 'success' })
  expect(input.checked).toBe(false)
  expect(new FormData(form).has('updates')).toBe(false)
  form.reset()
  await Promise.resolve()
  await nextTick()
  expect(input.checked).toBe(true)
  expect(new FormData(form).get('updates')).toBe('on')
})

it('preserves canceled resets and suppresses notifications during reset', async () => {
  const change = vi.fn()
  const { input, form } = await mount({ defaultChecked: true, 'onUpdate:modelValue': change })
  input.click()
  await nextTick()
  change.mockClear()
  form.addEventListener('reset', event => event.preventDefault(), { once: true })
  form.reset()
  await Promise.resolve()
  await nextTick()
  expect(input.checked).toBe(false)
  expect(change).not.toHaveBeenCalled()
  form.reset()
  await Promise.resolve()
  await nextTick()
  expect(input.checked).toBe(true)
  expect(change).not.toHaveBeenCalled()
})

it('restores rejected controlled requests and accepts owner updates', async () => {
  const change = vi.fn()
  const { input, props, form } = await mount({ modelValue: true, name: 'updates', 'onUpdate:modelValue': change })
  input.click()
  expect(new FormData(form).get('updates')).toBe('on')
  await nextTick()
  expect(change).toHaveBeenCalledExactlyOnceWith(false)
  expect(input.checked).toBe(true)
  props['onUpdate:modelValue'] = value => { props.modelValue = value }
  await nextTick()
  input.click()
  await nextTick()
  expect(input.checked).toBe(false)
  form.reset()
  await Promise.resolve()
  await nextTick()
  expect(input.checked).toBe(false)
})

it('exposes current uncontrolled form data in its model update callback', async () => {
  let form: HTMLFormElement
  const observed: FormDataEntryValue[][] = []
  const mounted = await mount({ name: 'updates', value: 'yes', 'onUpdate:modelValue': () => { observed.push(new FormData(form).getAll('updates')) } })
  form = mounted.form
  mounted.input.click()
  mounted.input.click()
  expect(observed).toEqual([['yes'], []])
})

it('keeps readonly switches focusable and submittable, then excludes disabled switches', async () => {
  const change = vi.fn()
  const { input, form, update, container } = await mount({ defaultChecked: true, name: 'updates', value: 'yes', readOnly: true, required: true, ariaDescribedby: 'help', 'onUpdate:modelValue': change })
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
  await update({ disabled: true })
  expect(new FormData(form).has('updates')).toBe(false)
})

it('does not validate an unchecked readonly switch or accept synthetic changes', async () => {
  const change = vi.fn()
  const { input, form, update } = await mount({ readOnly: true, required: true, 'onUpdate:modelValue': change })
  expect(form.checkValidity()).toBe(true)
  input.checked = true
  input.dispatchEvent(new Event('change', { bubbles: true }))
  expect(input.checked).toBe(false)
  expect(change).not.toHaveBeenCalled()
  await update({ readOnly: false })
  expect(form.checkValidity()).toBe(false)
})

it('keeps an explicit false model ahead of a true default during mounting and reset', async () => {
  const { input, form } = await mount({ modelValue: false, defaultChecked: true })
  expect(input.checked).toBe(false)
  form.reset()
  await Promise.resolve()
  await nextTick()
  expect(input.checked).toBe(false)
})
