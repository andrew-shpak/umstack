import { flushSync, mount, unmount } from 'svelte'
import { expect, it, vi } from 'vitest'
import Chip from '../src/Chip.svelte'

it('disables the close button of a disabled chip', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const onClose = vi.fn()
  const app = mount(Chip, { target: container, props: { closeable: true, disabled: true, onClose } })
  try {
    flushSync()
    const button = container.querySelector<HTMLButtonElement>('.chip-close')!
    expect(button.disabled).toBe(true)
    button.click()
    expect(onClose).not.toHaveBeenCalled()
  } finally { await unmount(app); container.remove() }
})
