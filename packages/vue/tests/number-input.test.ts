import { createApp, h, nextTick, ref } from 'vue'
import { expect, it } from 'vitest'
import NumberInput from '../src/NumberInput.vue'

it('steps from the current value, keeping its decimals and not jumping to min from zero', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const value = ref('1.25')
  const updates: string[] = []
  const app = createApp({
    render: () => h(NumberInput, {
      'aria-label': 'Amount', min: -10, modelValue: value.value,
      'onUpdate:modelValue': (next: string) => { updates.push(next); value.value = next },
    }),
  })
  try {
    app.mount(container); await nextTick()
    const input = container.querySelector('input')!
    const [increase, decrease] = container.querySelectorAll<HTMLButtonElement>('.number-input-stepper')
    increase!.click(); await nextTick()
    expect(input.value).toBe('2.25')
    value.value = '0'; await nextTick()
    decrease!.click(); await nextTick()
    expect(input.value).toBe('-1')
    expect(updates).toEqual(['2.25', '-1'])
  } finally { app.unmount(); container.remove() }
})
