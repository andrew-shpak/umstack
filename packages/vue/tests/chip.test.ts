import { createApp, h, nextTick } from 'vue'
import { expect, it, vi } from 'vitest'
import Chip from '../src/Chip.vue'

it('disables the close button of a disabled chip', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const close = vi.fn()
  const app = createApp({ render: () => h(Chip, { closeable: true, disabled: true, onClose: close }, () => 'Tag') })
  try {
    app.mount(container); await nextTick()
    const button = container.querySelector<HTMLButtonElement>('.chip-close')!
    expect(button.disabled).toBe(true)
    button.click()
    expect(close).not.toHaveBeenCalled()
  } finally { app.unmount(); container.remove() }
})
