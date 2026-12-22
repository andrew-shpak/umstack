import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CopyButton } from '../copy-button.js'

let root: ReturnType<typeof createRoot>
const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard')

afterEach(() => {
  root?.dispose()
  document.body.replaceChildren()
  vi.useRealTimers()
  vi.restoreAllMocks()
  if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard)
  else Reflect.deleteProperty(navigator, 'clipboard')
})

function clipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
}

function pendingCopy() {
  let resolve!: () => void
  let reject!: (error: unknown) => void
  const promise = new Promise<void>((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}

function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}

async function settle() {
  await Promise.resolve()
  root.flush()
}

describe('CopyButton', () => {
  it('copies inside the press gesture and announces pending and success without submitting a form', async () => {
    const pending = pendingCopy()
    const writeText = vi.fn(() => pending.promise)
    clipboard(writeText)
    const onCopy = vi.fn()
    const container = mount(<form><CopyButton text="https://meet.example/room" onCopy={onCopy} /></form>)
    const submit = vi.fn((event: Event) => event.preventDefault())
    container.querySelector('form')!.addEventListener('submit', submit)
    const button = container.querySelector('button')!
    const status = container.querySelector('[role="status"]')!
    expect(button.type).toBe('button')
    expect(button.getAttribute('aria-describedby')).toBe(status.id)
    expect(status.getAttribute('aria-live')).toBe('polite')
    button.click()
    expect(writeText).toHaveBeenCalledExactlyOnceWith('https://meet.example/room')
    root.flush()
    expect(button.dataset.state).toBe('pending')
    expect(button.disabled).toBe(true)
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(status.textContent).toBe('Copying…')
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(writeText).toHaveBeenCalledOnce()
    pending.resolve()
    await settle()
    expect(button.dataset.state).toBe('copied')
    expect(button.disabled).toBe(false)
    expect(status.textContent).toBe('Copied')
    expect(onCopy).toHaveBeenCalledExactlyOnceWith('https://meet.example/room')
    expect(submit).not.toHaveBeenCalled()
  })

  it('uses current labels and callbacks when props change during a copy', async () => {
    const pending = pendingCopy()
    clipboard(() => pending.promise)
    const first = vi.fn()
    const latest = vi.fn()
    const container = mount(<CopyButton text="room" label="Copy link" onCopy={first} />)
    const button = container.querySelector('button')!
    button.click()
    root.render(<CopyButton text="room" label="Copy this" pendingLabel="Working" copiedLabel="Done" onCopy={latest} />)
    root.flush()
    expect(button.textContent).toContain('Working')
    pending.resolve()
    await settle()
    expect(button.textContent).toContain('Done')
    expect(first).not.toHaveBeenCalled()
    expect(latest).toHaveBeenCalledExactlyOnceWith('room')
  })

  it('invalidates edited text even when it changes back before the old copy completes', async () => {
    const stale = pendingCopy()
    const latest = pendingCopy()
    const writeText = vi.fn().mockReturnValueOnce(stale.promise).mockReturnValueOnce(latest.promise)
    clipboard(writeText)
    const onCopy = vi.fn()
    const container = mount(<CopyButton text="first" onCopy={onCopy} />)
    const button = container.querySelector('button')!
    button.click()
    root.render(<CopyButton text="edited" onCopy={onCopy} />)
    root.flush()
    root.render(<CopyButton text="first" onCopy={onCopy} />)
    root.flush()
    expect(button.dataset.state).toBe('idle')
    stale.resolve()
    await settle()
    expect(button.dataset.state).toBe('idle')
    expect(onCopy).not.toHaveBeenCalled()
    button.click()
    expect(writeText).toHaveBeenLastCalledWith('first')
    latest.resolve()
    await settle()
    expect(onCopy).toHaveBeenCalledExactlyOnceWith('first')
  })

  it('guards empty and disabled text and cancels a disabled pending attempt', async () => {
    const pending = pendingCopy()
    const writeText = vi.fn(() => pending.promise)
    clipboard(writeText)
    const onCopy = vi.fn()
    const container = mount(<CopyButton text="" />)
    const button = container.querySelector('button')!
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(button.disabled).toBe(true)
    expect(writeText).not.toHaveBeenCalled()
    root.render(<CopyButton text="room" disabled />)
    root.flush()
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(writeText).not.toHaveBeenCalled()
    root.render(<CopyButton text="room" onCopy={onCopy} />)
    root.flush()
    button.click()
    root.render(<CopyButton text="room" disabled onCopy={onCopy} />)
    root.flush()
    pending.resolve()
    await settle()
    expect(button.dataset.state).toBe('idle')
    expect(onCopy).not.toHaveBeenCalled()
  })

  it('keeps an unresolved copy pending and resets feedback from the most recent completed copy', async () => {
    vi.useFakeTimers()
    const pending = pendingCopy()
    const writeText = vi.fn().mockReturnValueOnce(pending.promise).mockResolvedValue(undefined)
    clipboard(writeText)
    const container = mount(<CopyButton text="room" setup={{ resetDelay: 1000 }} />)
    vi.advanceTimersByTime(0)
    const button = container.querySelector('button')!
    button.click()
    root.flush()
    vi.advanceTimersByTime(60_000)
    root.flush()
    expect(button.dataset.state).toBe('pending')
    pending.resolve()
    await settle()
    vi.advanceTimersByTime(900)
    button.click()
    await settle()
    vi.advanceTimersByTime(100)
    root.flush()
    expect(button.dataset.state).toBe('copied')
    vi.advanceTimersByTime(900)
    root.flush()
    expect(button.dataset.state).toBe('idle')
    expect(container.querySelector('[role="status"]')!.textContent).toBe('')
  })

  it('reports rejected, synchronous, and unavailable clipboard failures using the current callback', async () => {
    const error = new Error('Access denied')
    const writeText = vi.fn().mockRejectedValue(error)
    clipboard(writeText)
    const first = vi.fn()
    const latest = vi.fn()
    const container = mount(<CopyButton text="room" onCopyError={first} />)
    root.render(<CopyButton text="current" errorLabel="Cannot copy" onCopyError={latest} />)
    root.flush()
    const button = container.querySelector('button')!
    button.click()
    await settle()
    expect(button.dataset.state).toBe('error')
    expect(container.querySelector('[role="status"]')!.textContent).toBe('Cannot copy')
    expect(latest).toHaveBeenLastCalledWith(error, 'current')
    expect(first).not.toHaveBeenCalled()
    clipboard(() => { throw error })
    button.click()
    root.flush()
    expect(latest).toHaveBeenCalledTimes(2)
    Reflect.deleteProperty(navigator, 'clipboard')
    button.click()
    root.flush()
    expect(button.dataset.state).toBe('error')
    expect(latest.mock.calls[2]![0]).toBeInstanceOf(Error)
  })

  it('cleans up reset timers and ignores completion and activation after disposal', async () => {
    vi.useFakeTimers()
    const pending = pendingCopy()
    const onCopy = vi.fn()
    clipboard(vi.fn().mockResolvedValue(undefined))
    const container = mount(<CopyButton text="room" onCopy={onCopy} />)
    vi.advanceTimersByTime(0)
    container.querySelector('button')!.click()
    await settle()
    vi.advanceTimersByTime(0)
    expect(vi.getTimerCount()).toBe(1)
    root.dispose()
    vi.advanceTimersByTime(0)
    expect(vi.getTimerCount()).toBe(0)
    onCopy.mockClear()
    const writeText = vi.fn(() => pending.promise)
    clipboard(writeText)
    const next = mount(<CopyButton text="later" onCopy={onCopy} />)
    vi.advanceTimersByTime(0)
    const button = next.querySelector('button')!
    button.click()
    root.flush()
    root.dispose()
    vi.advanceTimersByTime(0)
    pending.resolve()
    await Promise.resolve()
    button.disabled = false
    button.click()
    expect(writeText).toHaveBeenCalledOnce()
    expect(onCopy).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('keeps icon-only controls named and associates separate polite status regions', () => {
    const container = mount(<div><CopyButton text="a" label="Copy room" setup={{ iconOnly: true, color: 'primary', disableAnimation: true }} /><CopyButton text="b" /></div>)
    const [first, second] = [...container.querySelectorAll('button')]
    expect(first!.getAttribute('aria-label')).toBe('Copy room')
    expect(first!.hasAttribute('data-icon-only')).toBe(true)
    expect(first!.hasAttribute('data-disable-animation')).toBe(true)
    expect(first!.dataset.variant).toBe('bordered')
    expect(first!.dataset.color).toBe('primary')
    expect(first!.getAttribute('aria-describedby')).not.toBe(second!.getAttribute('aria-describedby'))
    expect(first!.querySelector('.copy-button-label')).toBeNull()
  })
})
