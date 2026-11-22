import { createApp, h, nextTick } from 'vue'
import { expect, it } from 'vitest'
import Input from '../src/Input.vue'
import Textarea from '../src/Textarea.vue'
import NumberInput from '../src/NumberInput.vue'
import Slider from '../src/Slider.vue'
import Select from '../src/Select.vue'

it.each([Input, Textarea, NumberInput, Slider, Select])('associates a visible label and author description with its native control', async Component => {
  const container = document.createElement('div'); document.body.append(container)
  const app = createApp({ render: () => h(Component as any, { label: 'Quantity', description: 'Required for checkout', 'aria-describedby': 'external-help' }) })
  try {
    app.mount(container); await nextTick()
    const control = container.querySelector('input, textarea, select')!
    expect(container.querySelector('label')?.htmlFor).toBe(control.id)
    expect(control.id).not.toBe('')
    expect(control.getAttribute('aria-describedby')).toContain('external-help')
    if (Component !== Slider) {
      const ids = control.getAttribute('aria-describedby')!.split(' ')
      expect(ids.some(id => document.getElementById(id)?.textContent?.includes('Required for checkout'))).toBe(true)
    }
  } finally { app.unmount(); container.remove() }
})

it('describes the focusable tooltip trigger', async () => {
  const { default: Tooltip } = await import('../src/Tooltip.vue')
  const container = document.createElement('div'); document.body.append(container)
  const app = createApp({ render: () => h(Tooltip, { content: 'Extra help' }, { default: () => h('button', { 'aria-describedby': 'help' }, 'Save') }) })
  try {
    app.mount(container); await nextTick()
    const id = container.querySelector('[role="tooltip"]')!.id
    expect(container.querySelector('button')!.getAttribute('aria-describedby')).toBe(`help ${id}`)
  } finally { app.unmount(); container.remove() }
})
