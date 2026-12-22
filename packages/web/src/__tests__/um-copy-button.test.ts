import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmCopyButton } from '../elements/um-copy-button.js'

const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
beforeAll(() => {
  if (!customElements.get('um-copy-button')) customElements.define('um-copy-button', UmCopyButton)
})
afterEach(() => {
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

function mount(text = 'room', attrs: Record<string, string> = {}) {
  const element = document.createElement('um-copy-button') as UmCopyButton
  element.text = text
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value)
  document.body.append(element)
  return element
}

describe('UmCopyButton', () => {
  it('copies in the gesture, blocks duplicate pending attempts, and announces success with a bubbling event', async () => {
    const pending = pendingCopy()
    const writeText = vi.fn(() => pending.promise)
    clipboard(writeText)
    const element = mount('https://meet.example/room')
    const success = vi.fn()
    document.body.addEventListener('um-copy', success, { once: true })
    const button = element.querySelector('button')!
    const status = element.querySelector('[role="status"]')!
    button.click()
    expect(writeText).toHaveBeenCalledExactlyOnceWith('https://meet.example/room')
    expect(button.dataset.state).toBe('pending')
    expect(button.disabled).toBe(true)
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(button.getAttribute('aria-describedby')).toBe(status.id)
    expect(status.getAttribute('aria-live')).toBe('polite')
    expect(status.textContent).toBe('Copying…')
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(writeText).toHaveBeenCalledOnce()
    pending.resolve()
    await Promise.resolve()
    expect(button.dataset.state).toBe('copied')
    expect(button.disabled).toBe(false)
    expect(button.hasAttribute('aria-busy')).toBe(false)
    expect(status.textContent).toBe('Copied')
    expect(success).toHaveBeenCalledOnce()
    expect((success.mock.calls[0]![0] as CustomEvent).detail).toEqual({ text: 'https://meet.example/room' })
    expect((success.mock.calls[0]![0] as CustomEvent).composed).toBe(true)
  })

  it('patches current labels and styles without replacing the focused button', async () => {
    const pending = pendingCopy()
    clipboard(() => pending.promise)
    const element = mount('room', { 'icon-only': '', label: 'Copy link' })
    const button = element.querySelector('button')!
    button.focus()
    expect(button.getAttribute('aria-label')).toBe('Copy link')
    button.click()
    element.setAttribute('pending-label', 'Working')
    element.setAttribute('copied-label', 'Done')
    element.setAttribute('color', 'primary')
    element.setAttribute('variant', 'light')
    element.setAttribute('radius', 'full')
    element.setAttribute('disable-animation', '')
    expect(element.querySelector('button')).toBe(button)
    expect(document.activeElement).toBe(button)
    expect(button.getAttribute('aria-label')).toBe('Working')
    expect(button.dataset.variant).toBe('light')
    expect(button.dataset.color).toBe('primary')
    expect(button.dataset.radius).toBe('full')
    expect(button.hasAttribute('data-disable-animation')).toBe(true)
    pending.resolve()
    await Promise.resolve()
    expect(button.getAttribute('aria-label')).toBe('Done')
    element.removeAttribute('icon-only')
    expect(button.hasAttribute('aria-label')).toBe(false)
    expect(element.querySelector<HTMLElement>('.copy-button-label')!.hidden).toBe(false)
  })

  it('invalidates edited text including edits that return to the original value', async () => {
    const stale = pendingCopy()
    const current = pendingCopy()
    const writeText = vi.fn().mockReturnValueOnce(stale.promise).mockReturnValueOnce(current.promise)
    clipboard(writeText)
    const element = mount('first')
    const success = vi.fn()
    element.addEventListener('um-copy', success)
    const button = element.querySelector('button')!
    button.click()
    element.text = 'edited'
    element.text = 'first'
    expect(button.dataset.state).toBe('idle')
    expect(button.disabled).toBe(false)
    stale.resolve()
    await Promise.resolve()
    expect(success).not.toHaveBeenCalled()
    expect(button.dataset.state).toBe('idle')
    element.text = 'current'
    button.click()
    current.resolve()
    await Promise.resolve()
    expect(writeText).toHaveBeenLastCalledWith('current')
    expect((success.mock.calls[0]![0] as CustomEvent).detail).toEqual({ text: 'current' })
  })

  it('guards disabled and empty values and suppresses completion after disabling', async () => {
    const pending = pendingCopy()
    const writeText = vi.fn(() => pending.promise)
    clipboard(writeText)
    const element = mount('')
    const button = element.querySelector('button')!
    const success = vi.fn()
    element.addEventListener('um-copy', success)
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(writeText).not.toHaveBeenCalled()
    element.text = 'room'
    element.disabled = true
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(writeText).not.toHaveBeenCalled()
    element.disabled = false
    button.click()
    element.disabled = true
    pending.resolve()
    await Promise.resolve()
    expect(success).not.toHaveBeenCalled()
    expect(button.dataset.state).toBe('idle')
    expect(button.disabled).toBe(true)
  })

  it('allows a long pending request and resets feedback from the last completed copy', async () => {
    vi.useFakeTimers()
    const pending = pendingCopy()
    clipboard(vi.fn().mockReturnValueOnce(pending.promise).mockResolvedValue(undefined))
    const element = mount('room', { 'reset-delay': '1000' })
    const button = element.querySelector('button')!
    button.click()
    vi.advanceTimersByTime(60_000)
    expect(button.dataset.state).toBe('pending')
    expect(vi.getTimerCount()).toBe(0)
    pending.resolve()
    await Promise.resolve()
    vi.advanceTimersByTime(900)
    button.click()
    await Promise.resolve()
    vi.advanceTimersByTime(100)
    expect(button.dataset.state).toBe('copied')
    vi.advanceTimersByTime(900)
    expect(button.dataset.state).toBe('idle')
    expect(element.querySelector('[role="status"]')!.textContent).toBe('')
  })

  it('reports asynchronous, synchronous, and unavailable clipboard failures and remains retryable', async () => {
    const error = new Error('Access denied')
    clipboard(vi.fn().mockRejectedValue(error))
    const element = mount('room', { 'error-label': 'Cannot copy' })
    const failure = vi.fn()
    element.addEventListener('um-copy-error', failure)
    const button = element.querySelector('button')!
    button.click()
    await Promise.resolve()
    expect(button.dataset.state).toBe('error')
    expect(button.disabled).toBe(false)
    expect(element.querySelector('[role="status"]')!.textContent).toBe('Cannot copy')
    expect((failure.mock.calls[0]![0] as CustomEvent).detail).toEqual({ text: 'room', error })
    clipboard(() => { throw error })
    button.click()
    expect(failure).toHaveBeenCalledTimes(2)
    Reflect.deleteProperty(navigator, 'clipboard')
    button.click()
    expect(failure).toHaveBeenCalledTimes(3)
    expect((failure.mock.calls[2]![0] as CustomEvent).detail.error).toBeInstanceOf(Error)
  })

  it('cancels timers and late events on disconnect then reconnects with one live listener', async () => {
    vi.useFakeTimers()
    const pending = pendingCopy()
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockReturnValueOnce(pending.promise).mockResolvedValue(undefined)
    clipboard(writeText)
    const element = mount('room')
    const button = element.querySelector('button')!
    const success = vi.fn()
    element.addEventListener('um-copy', success)
    button.click()
    await Promise.resolve()
    expect(vi.getTimerCount()).toBe(1)
    element.remove()
    expect(vi.getTimerCount()).toBe(0)
    document.body.append(element)
    expect(element.querySelector('button')).toBe(button)
    expect(button.dataset.state).toBe('idle')
    button.click()
    element.remove()
    pending.resolve()
    await Promise.resolve()
    expect(success).toHaveBeenCalledOnce()
    button.disabled = false
    button.click()
    expect(writeText).toHaveBeenCalledTimes(2)
    document.body.append(element)
    button.click()
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledTimes(3)
    expect(success).toHaveBeenCalledTimes(2)
  })

  it('uses non-submitting buttons and distinct status IDs for sibling controls', async () => {
    clipboard(vi.fn().mockResolvedValue(undefined))
    const form = document.createElement('form')
    const first = mount('a')
    const second = mount('b')
    form.append(first, second)
    document.body.append(form)
    const submit = vi.fn((event: Event) => event.preventDefault())
    form.addEventListener('submit', submit)
    const [left, right] = [...form.querySelectorAll('button')]
    expect(left!.type).toBe('button')
    expect(left!.getAttribute('aria-describedby')).not.toBe(right!.getAttribute('aria-describedby'))
    left!.click()
    await Promise.resolve()
    expect(submit).not.toHaveBeenCalled()
  })
})
