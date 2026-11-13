import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { Toast, ToastRegion } from '../toast.js'

let root: ReturnType<typeof createRoot>
beforeAll(() => Object.defineProperty(HTMLElement.prototype, 'showPopover', { configurable: true, value(this: HTMLElement) { this.style.display = 'block' } }))
afterAll(() => Reflect.deleteProperty(HTMLElement.prototype, 'showPopover'))
beforeEach(() => vi.useFakeTimers())
afterEach(() => { root?.dispose(); document.body.replaceChildren(); vi.useRealTimers() })
function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}

it('uses the current close callback, honors duration changes, and cleans up on disposal', () => {
  const first = vi.fn()
  const second = vi.fn()
  mount(<Toast duration={1000} onClose={first} />)
  vi.advanceTimersByTime(500)
  root.render(<Toast duration={2000} onClose={second} />)
  root.flush()
  vi.advanceTimersByTime(1999)
  expect(second).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1)
  expect(first).not.toHaveBeenCalled()
  expect(second).toHaveBeenCalledOnce()
  root.render(<Toast duration={3000} onClose={second} />)
  root.flush()
  root.dispose()
  vi.runAllTimers()
  expect(second).toHaveBeenCalledOnce()
})

it('pauses on interaction and closes manually without submitting a form or repeating the callback', () => {
  const close = vi.fn()
  const container = mount(<form><ToastRegion><Toast setup={{ closeable: true }} duration={1000} onClose={close} title="Saved" /></ToastRegion></form>)
  expect(container.querySelector('[role="region"]')!.getAttribute('aria-label')).toBe('Notifications')
  const node = container.querySelector<HTMLElement>('.toast')!
  const button = node.querySelector('button')!
  vi.advanceTimersByTime(200)
  node.dispatchEvent(new Event('pointerenter'))
  button.focus()
  node.dispatchEvent(new Event('pointerleave'))
  vi.advanceTimersByTime(5000)
  expect(close).not.toHaveBeenCalled()
  expect(button.type).toBe('button')
  button.click()
  button.blur()
  vi.advanceTimersByTime(5000)
  expect(close).toHaveBeenCalledOnce()
})

it('keeps duration zero persistent and hides timeout progress', () => {
  const close = vi.fn()
  const container = mount(<Toast duration={0} onClose={close} />)
  vi.runAllTimers()
  expect(close).not.toHaveBeenCalled()
  expect(container.querySelector('.toast-progress')).toBeNull()
})
