import { render } from '@solidjs/web'
import { expect, it } from 'vitest'
import { Textarea } from '../src/textarea.js'
import { NumberInput } from '../src/number-input.js'
import { Slider } from '../src/slider.js'
import { Select } from '../src/select.js'

it.each([Textarea, NumberInput, Slider, Select])('associates native controls with visible labels and external descriptions', Component => {
  const container = document.createElement('div'); document.body.append(container)
  const dispose = render(() => <Component label="Quantity" aria-describedby="external-help" />, container)
  try {
    const control = container.querySelector('input, textarea, select')!
    expect(container.querySelector('label')?.htmlFor).toBe(control.id)
    expect(control.id).not.toBe('')
    expect(control.getAttribute('aria-describedby')).toContain('external-help')
  } finally { dispose(); container.remove() }
})

it('describes the focusable tooltip trigger', async () => {
  const { Tooltip } = await import('../src/tooltip.js')
  const container = document.createElement('div'); document.body.append(container)
  const dispose = render(() => <Tooltip content="Extra help"><button aria-describedby="help">Save</button></Tooltip>, container)
  try {
    const id = container.querySelector('[role="tooltip"]')!.id
    expect(container.querySelector('button')!.getAttribute('aria-describedby')).toBe(`help ${id}`)
  } finally { dispose(); container.remove() }
})
