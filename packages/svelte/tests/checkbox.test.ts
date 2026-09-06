import { flushSync, mount, tick, unmount } from 'svelte'
import { afterEach, expect, it } from 'vitest'
import Harness from './CheckboxHarness.svelte'
import type { CheckboxProps } from '../src/checkbox.js'

let cleanup = async () => {}
const flush = async () => { flushSync(); await tick(); flushSync(); await tick() }
afterEach(async () => { await cleanup(); document.body.replaceChildren() })
async function setup(initial: CheckboxProps) {
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(Harness, { target: container, props: { initial } })
  cleanup = () => unmount(app); await flush()
  const input = container.querySelector('input')!
  return { container, input, app }
}

it('supports bind:checked in both directions', async () => {
  const { input, container, app } = await setup({})
  expect(app.getChecked()).toBe(false)
  input.click(); await flush()
  expect(container.querySelector('output')?.textContent).toBe('true')
  app.setChecked(false); await flush()
  expect(input.checked).toBe(false)
})

it('preserves selection through prop changes and resets both the input and its binding', async () => {
  const { input, container, app } = await setup({ defaultChecked: true })
  expect(app.getChecked()).toBe(true)
  input.click(); await flush()
  app.update({ color: 'success', defaultChecked: false }); await flush()
  expect(input.checked).toBe(false)
  container.querySelector('form')!.reset(); await flush()
  expect(input.checked).toBe(true)
  expect(app.getChecked()).toBe(true)
  expect(container.querySelector('output')?.textContent).toBe('true')
})

it('blocks readonly activation and updates indeterminate state and custom icons', async () => {
  const { input, container, app } = await setup({ defaultChecked: true, indeterminate: true, readOnly: true, required: true })
  input.click(); await flush()
  expect(input.checked).toBe(true)
  expect(input.indeterminate).toBe(true)
  expect(input.required).toBe(false)
  expect(container.querySelector('.checkbox-icon')?.textContent).toBe('Custom icon')
  app.update({ indeterminate: false, readOnly: false }); await flush()
  expect(input.indeterminate).toBe(false)
  input.click(); await flush()
  expect(input.checked).toBe(false)
})
