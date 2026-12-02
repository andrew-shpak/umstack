import { render } from '@solidjs/web'
import { expect, it, vi } from 'vitest'
import { Chip } from '../src/chip.js'

it('disables the close button of a disabled chip', () => {
  const container = document.createElement('div'); document.body.append(container)
  const close = vi.fn()
  const dispose = render(() => <Chip disabled onClose={close}>Tag</Chip>, container)
  try {
    const button = container.querySelector<HTMLButtonElement>('.chip-close')!
    expect(button.disabled).toBe(true)
    button.click()
    expect(close).not.toHaveBeenCalled()
  } finally { dispose(); container.remove() }
})
