import { mount, unmount, tick } from 'svelte'
import { expect, it } from 'vitest'
import Input from '../src/Input.svelte'
import Textarea from '../src/Textarea.svelte'
import NumberInput from '../src/NumberInput.svelte'
import Slider from '../src/Slider.svelte'
import Select from '../src/Select.svelte'

it.each([Input, Textarea, NumberInput, Slider, Select])('preserves visible labels and merges native field descriptions', async Component => {
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(Component as any, { target: container, props: { label: 'Quantity', description: 'Required for checkout', 'aria-describedby': 'external-help' } })
  try {
    await tick()
    const control = container.querySelector('input, textarea, select')!
    expect(container.querySelector('label')?.htmlFor).toBe(control.id)
    expect(control.id).not.toBe('')
    expect(control.getAttribute('aria-describedby')).toContain('external-help')
    if (Component !== Slider) {
      const ids = control.getAttribute('aria-describedby')!.split(' ')
      expect(ids.some(id => document.getElementById(id)?.textContent?.includes('Required for checkout'))).toBe(true)
    }
  } finally { await unmount(app); container.remove() }
})

it('describes the focusable tooltip child', async () => {
  const { default: Harness } = await import('./AccessibilityTooltipHarness.svelte')
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(Harness, { target: container })
  try {
    await tick()
    const id = container.querySelector('[role="tooltip"]')!.id
    expect(container.querySelector('button')!.getAttribute('aria-describedby')).toBe(`help ${id}`)
  } finally { await unmount(app); container.remove() }
})
