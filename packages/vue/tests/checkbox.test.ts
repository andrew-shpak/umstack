import { createApp, h, nextTick, shallowReactive } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import { Checkbox } from '../src/checkbox.js'
import { CheckboxGroup } from '../src/checkbox-group.js'
import type { CheckboxProps } from '../src/checkbox.js'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })
async function mount(initial: CheckboxProps & { 'onUpdate:modelValue'?: (value: boolean) => void }) {
  const props = shallowReactive({ ...initial })
  const container = document.createElement('div'); document.body.append(container)
  const app = createApp({ render: () => h('form', [h(Checkbox, props, { default: () => 'Accept', icon: () => h('span', 'Custom icon') })]) })
  app.mount(container); cleanup = () => app.unmount(); await nextTick()
  const input = container.querySelector('input')!
  return { container, props, input, update: async (next: Partial<CheckboxProps>) => { Object.assign(props, next); await nextTick() } }
}

it('supports controlled model acceptance and rejection with native restoration', async () => {
  const update = vi.fn()
  const { input, props } = await mount({ modelValue: true, 'onUpdate:modelValue': update })
  input.click(); await nextTick()
  expect(update).toHaveBeenCalledExactlyOnceWith(false)
  expect(input.checked).toBe(true)
  props['onUpdate:modelValue'] = value => { props.modelValue = value }
  await nextTick()
  input.click(); await nextTick()
  expect(input.checked).toBe(false)
})

it('preserves uncontrolled state and initial reset defaults through new props', async () => {
  const { input, container, update } = await mount({ defaultChecked: true })
  input.click(); await nextTick()
  await update({ defaultChecked: false, color: 'success' })
  expect(input.checked).toBe(false)
  container.querySelector('form')!.reset(); await Promise.resolve(); await nextTick()
  expect(input.checked).toBe(true)
})

it('blocks readonly activation and keeps the indeterminate property current', async () => {
  const { input, container, update } = await mount({ defaultChecked: true, indeterminate: true, readOnly: true, required: true })
  input.click(); await nextTick()
  expect(input.checked).toBe(true)
  expect(input.indeterminate).toBe(true)
  expect(input.required).toBe(false)
  expect(container.querySelector('.checkbox-icon')?.textContent).toBe('Custom icon')
  await update({ indeterminate: false, readOnly: false })
  expect(input.indeterminate).toBe(false)
  input.click(); await nextTick()
  expect(input.checked).toBe(false)
})

it('supports v-model:value on CheckboxGroup', async () => {
  const state = shallowReactive({ value: ['a'] })
  const container = document.createElement('div'); document.body.append(container)
  const app = createApp({ render: () => h(CheckboxGroup, { value: state.value, 'onUpdate:value': value => { state.value = value } }, {
    default: () => h(Checkbox, { value: 'b' }, { default: () => 'B' }),
  }) })
  app.mount(container); cleanup = () => app.unmount()
  container.querySelector('input')!.click(); await nextTick()
  expect(state.value).toEqual(['a', 'b'])
  expect(container.querySelector('input')!.checked).toBe(true)
})
