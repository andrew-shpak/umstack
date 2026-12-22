import { flushSync, mount, tick, unmount } from 'svelte'
import { afterEach, expect, it, vi } from 'vitest'
import type { AutocompleteItem } from '@umstack/core'
import Harness from './AutocompletePerformanceHarness.svelte'

let cleanup = async () => {}
const flush = async () => { flushSync(); await tick(); flushSync(); await tick() }
afterEach(async () => { await cleanup(); vi.restoreAllMocks(); document.body.replaceChildren() })

async function setup(initial: { value?: string; items?: AutocompleteItem[]; onSelectionChange?: (value: string, label: string) => void; onInputChange?: (value: string) => void } = {}) {
  const container = document.createElement('div')
  document.body.append(container)
  const app = mount(Harness, { target: container, props: { initial } })
  cleanup = () => unmount(app)
  await flush()
  return { container, app }
}

it('normalizes each query once while keeping item replacements and query changes live', async () => {
  const items = Array.from({ length: 100 }, (_, index) => ({ value: String(index), label: `Needle ${index}` }))
  const { container, app } = await setup({ items })
  const normalize = vi.spyOn(String.prototype, 'toLowerCase')
  app.update({ value: 'NEEDLE' }); await flush()
  expect(normalize.mock.contexts.filter(value => String(value) === 'NEEDLE')).toHaveLength(1)
  expect(container.querySelectorAll('[role="option"]')).toHaveLength(100)

  app.update({ items: [{ value: 'keep', label: 'New Needle' }, { value: 'other', label: 'Other' }] }); await flush()
  expect(Array.from(container.querySelectorAll('[role="option"]'), item => item.textContent?.trim())).toEqual(['New Needle'])
  app.update({ value: 'oThEr' }); await flush()
  expect(Array.from(container.querySelectorAll('[role="option"]'), item => item.textContent?.trim())).toEqual(['Other'])
  app.update({ value: '' }); await flush()
  expect(container.querySelectorAll('[role="option"]')).toHaveLength(2)
})

it('retains filtered order, disabled selection guards and current selection callbacks', async () => {
  const selection = vi.fn(), inputChange = vi.fn()
  const { container, app } = await setup({ value: 'a', items: [
    { value: 'blocked', label: 'Alpha', disabled: true },
    { value: 'beta', label: 'Beta' },
    { value: 'gamma', label: 'Gamma' },
  ], onSelectionChange: selection })
  const input = container.querySelector('input')!
  const options = container.querySelectorAll<HTMLElement>('[role="option"]')
  expect(Array.from(options, option => option.dataset.value)).toEqual(['blocked', 'beta', 'gamma'])
  options[0]!.click(); await flush()
  expect(selection).not.toHaveBeenCalled()
  app.update({ onInputChange: inputChange }); await flush()
  options[1]!.click(); await flush()
  expect(selection).toHaveBeenCalledExactlyOnceWith('beta', 'Beta')
  expect(inputChange).toHaveBeenCalledExactlyOnceWith('Beta')
  expect(input.value).toBe('Beta')
  expect(input.getAttribute('aria-expanded')).toBe('false')
})
