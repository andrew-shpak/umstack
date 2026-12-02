import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { Chip } from '../src/chip.js'

afterEach(() => document.body.replaceChildren())

it('disables the close button of a disabled chip', () => {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const close = vi.fn()
  flushSync(() => root.render(<Chip disabled onClose={close}>Tag</Chip>))
  const button = container.querySelector<HTMLButtonElement>('.chip-close')!
  expect(button.disabled).toBe(true)
  button.click()
  expect(close).not.toHaveBeenCalled()
  flushSync(() => root.unmount())
})
