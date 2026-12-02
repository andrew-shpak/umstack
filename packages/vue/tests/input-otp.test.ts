import { createApp, h, nextTick, ref } from 'vue'
import { afterEach, expect, it } from 'vitest'
import InputOTP from '../src/InputOTP.vue'

afterEach(() => document.body.replaceChildren())

async function mount(props: Record<string, unknown>) {
  const container = document.createElement('div'); document.body.append(container)
  const value = ref('1234')
  const updates: string[] = []
  const app = createApp({
    render: () => h(InputOTP, {
      length: 6, ...props, modelValue: value.value,
      'onUpdate:modelValue': (next: string) => { updates.push(next); value.value = next },
    }),
  })
  app.mount(container); await nextTick()
  const cells = [...container.querySelectorAll('input')]
  return { cells, updates, app, text: () => cells.map(cell => cell.value).join('') }
}

function paste(target: HTMLElement, text: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
  target.dispatchEvent(event)
}

it('keeps a read-only code unchanged on paste and Backspace', async () => {
  const { cells, updates, app, text } = await mount({ readOnly: true })
  paste(cells[0]!, '999999')
  cells[4]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }))
  await nextTick()
  expect(text()).toBe('1234')
  expect(updates).toEqual([])
  app.unmount()
})

it('ignores pasted text without digits instead of clearing the code', async () => {
  const { cells, updates, app, text } = await mount({})
  paste(cells[0]!, 'not a code'); await nextTick()
  expect(text()).toBe('1234')
  paste(cells[0]!, '98-76-54'); await nextTick()
  expect(text()).toBe('987654')
  expect(updates).toEqual(['987654'])
  app.unmount()
})
