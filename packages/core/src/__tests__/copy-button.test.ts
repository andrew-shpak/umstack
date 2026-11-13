import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CopyController, type CopyState } from '../copy-button.js'

const controllers: CopyController[] = []

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  for (const controller of controllers.splice(0)) controller.dispose()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function deferredCopy() {
  let resolve!: () => void
  let reject!: (error: unknown) => void
  const promise = new Promise<void>((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}

function clipboard(writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)) {
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  return writeText
}

function createController() {
  const values = { text: 'room', disabled: false, resetDelay: 2000 }
  const onStateChange = vi.fn<(state: CopyState) => void>()
  const onCopy = vi.fn<(text: string) => void>()
  const onCopyError = vi.fn<(error: unknown, text: string) => void>()
  const controller = new CopyController({
    text: () => values.text,
    disabled: () => values.disabled,
    resetDelay: () => values.resetDelay,
    onStateChange,
    onCopy,
    onCopyError,
  })
  controllers.push(controller)
  return { controller, values, onStateChange, onCopy, onCopyError }
}

describe('CopyController', () => {
  it('writes synchronously and publishes completed state before notifying consumers', async () => {
    const { controller, onStateChange, onCopy } = createController()
    const observations: string[] = []
    const writeText = clipboard(vi.fn(() => {
      observations.push(`write:${controller.state}`)
      return Promise.resolve()
    }))
    onStateChange.mockImplementation(state => observations.push(`state:${state}:${controller.state}`))
    onCopy.mockImplementation(text => observations.push(`copy:${text}:${controller.state}`))

    controller.copy()
    expect(writeText).toHaveBeenCalledExactlyOnceWith('room')
    expect(observations).toEqual(['state:pending:pending', 'write:pending'])
    await Promise.resolve()
    expect(observations).toEqual([
      'state:pending:pending', 'write:pending', 'state:copied:copied', 'copy:room:copied',
    ])
  })

  it('keeps one pending attempt without starting the feedback reset countdown', async () => {
    const pending = deferredCopy()
    const writeText = clipboard(vi.fn(() => pending.promise))
    const { controller, onStateChange } = createController()
    controller.copy()
    controller.copy()
    vi.advanceTimersByTime(60_000)
    controller.copy()

    expect(writeText).toHaveBeenCalledOnce()
    expect(controller.state).toBe('pending')
    expect(onStateChange).toHaveBeenCalledExactlyOnceWith('pending')
    expect(vi.getTimerCount()).toBe(0)
    pending.resolve()
    await Promise.resolve()
    expect(controller.state).toBe('copied')
  })

  it('reports rejection with an undefined reason as failure and permits a successful retry', async () => {
    const writeText = clipboard(vi.fn<(text: string) => Promise<void>>()
      .mockRejectedValueOnce(undefined).mockResolvedValue(undefined))
    const { controller, onCopy, onCopyError } = createController()
    onCopyError.mockImplementation(() => expect(controller.state).toBe('error'))
    controller.copy()
    await Promise.resolve()

    expect(onCopyError).toHaveBeenCalledExactlyOnceWith(undefined, 'room')
    expect(onCopy).not.toHaveBeenCalled()
    controller.copy()
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledTimes(2)
    expect(onCopy).toHaveBeenCalledExactlyOnceWith('room')
    expect(controller.state).toBe('copied')
  })

  it('handles a missing browser navigator without throwing out of the activation', () => {
    vi.stubGlobal('navigator', undefined)
    const { controller, onCopyError } = createController()
    expect(() => controller.copy()).not.toThrow()
    expect(controller.state).toBe('error')
    expect(onCopyError).toHaveBeenCalledExactlyOnceWith(expect.any(Error), 'room')
    expect(onCopyError.mock.calls[0]![0]).toHaveProperty('message', 'Clipboard access is unavailable')
  })

  it('silently synchronizes changed text and cancels its old feedback timer', async () => {
    clipboard()
    const { controller, values, onStateChange } = createController()
    controller.copy()
    await Promise.resolve()
    onStateChange.mockClear()
    values.text = 'edited'

    expect(controller.sync(false)).toBe('idle')
    expect(controller.state).toBe('idle')
    expect(vi.getTimerCount()).toBe(0)
    expect(controller.sync()).toBe('idle')
    vi.runAllTimers()
    expect(onStateChange).not.toHaveBeenCalled()
  })

  it('rechecks current text when a promise settles even if the owner has not called sync', async () => {
    const pending = deferredCopy()
    clipboard(vi.fn(() => pending.promise))
    const { controller, values, onCopy, onCopyError } = createController()
    controller.copy()
    values.text = 'edited'
    pending.resolve()
    await Promise.resolve()

    expect(controller.state).toBe('idle')
    expect(onCopy).not.toHaveBeenCalled()
    expect(onCopyError).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('does not let a stale success clear or complete the newer pending attempt', async () => {
    const stale = deferredCopy()
    const current = deferredCopy()
    const writeText = clipboard(vi.fn<(text: string) => Promise<void>>()
      .mockReturnValueOnce(stale.promise).mockReturnValueOnce(current.promise))
    const { controller, values, onCopy } = createController()
    controller.copy()
    values.text = 'edited'
    controller.sync()
    controller.copy()
    stale.resolve()
    await Promise.resolve()
    controller.copy()

    expect(controller.state).toBe('pending')
    expect(writeText).toHaveBeenCalledTimes(2)
    expect(onCopy).not.toHaveBeenCalled()
    current.resolve()
    await Promise.resolve()
    expect(onCopy).toHaveBeenCalledExactlyOnceWith('edited')
  })

  it('does not let a stale failure replace successful feedback or restart its countdown', async () => {
    const stale = deferredCopy()
    clipboard(vi.fn<(text: string) => Promise<void>>()
      .mockReturnValueOnce(stale.promise).mockResolvedValue(undefined))
    const { controller, values, onCopy, onCopyError } = createController()
    values.resetDelay = 1000
    controller.copy()
    values.text = 'edited'
    controller.copy()
    await Promise.resolve()
    vi.advanceTimersByTime(900)
    stale.reject(new Error('stale failure'))
    await Promise.resolve()

    expect(controller.state).toBe('copied')
    expect(onCopy).toHaveBeenCalledExactlyOnceWith('edited')
    expect(onCopyError).not.toHaveBeenCalled()
    vi.advanceTimersByTime(100)
    expect(controller.state).toBe('idle')
  })

  it('invalidates pending work when disabled even if reenabled before it completes', async () => {
    const pending = deferredCopy()
    const writeText = clipboard(vi.fn(() => pending.promise))
    const { controller, values, onCopy } = createController()
    controller.copy()
    values.disabled = true
    controller.sync()
    controller.copy()
    values.disabled = false
    controller.sync()
    pending.resolve()
    await Promise.resolve()

    expect(writeText).toHaveBeenCalledOnce()
    expect(controller.state).toBe('idle')
    expect(onCopy).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('cancels previous feedback immediately when a retry remains pending beyond its old deadline', async () => {
    const pending = deferredCopy()
    clipboard(vi.fn<(text: string) => Promise<void>>()
      .mockResolvedValueOnce(undefined).mockReturnValueOnce(pending.promise))
    const { controller, values } = createController()
    values.resetDelay = 1000
    controller.copy()
    await Promise.resolve()
    vi.advanceTimersByTime(900)
    controller.copy()
    vi.advanceTimersByTime(5000)

    expect(controller.state).toBe('pending')
    expect(vi.getTimerCount()).toBe(0)
    pending.resolve()
    await Promise.resolve()
    vi.advanceTimersByTime(999)
    expect(controller.state).toBe('copied')
    vi.advanceTimersByTime(1)
    expect(controller.state).toBe('idle')
  })

  it('reads the latest reset delay when completion starts the countdown', async () => {
    const pending = deferredCopy()
    clipboard(vi.fn(() => pending.promise))
    const { controller, values } = createController()
    controller.copy()
    values.resetDelay = 300
    pending.resolve()
    await Promise.resolve()
    vi.advanceTimersByTime(299)
    expect(controller.state).toBe('copied')
    vi.advanceTimersByTime(1)
    expect(controller.state).toBe('idle')
  })

  it.each([-1, Infinity, NaN])('falls back to two seconds for reset delay %s', async resetDelay => {
    clipboard()
    const { controller, values } = createController()
    values.resetDelay = resetDelay
    controller.copy()
    await Promise.resolve()
    vi.advanceTimersByTime(1999)
    expect(controller.state).toBe('copied')
    vi.advanceTimersByTime(1)
    expect(controller.state).toBe('idle')
  })

  it('allows zero reset delay while delivering success before the reset callback', async () => {
    clipboard()
    const { controller, values, onCopy, onStateChange } = createController()
    values.resetDelay = 0
    controller.copy()
    await Promise.resolve()
    expect(controller.state).toBe('copied')
    expect(onCopy).toHaveBeenCalledExactlyOnceWith('room')
    vi.runAllTimers()
    expect(controller.state).toBe('idle')
    expect(onStateChange.mock.calls.map(([state]) => state)).toEqual(['pending', 'copied', 'idle'])
  })

  it('ignores rejected pending work and further activations after disposal', async () => {
    const pending = deferredCopy()
    const writeText = clipboard(vi.fn(() => pending.promise))
    const { controller, onStateChange, onCopy, onCopyError } = createController()
    controller.copy()
    controller.dispose()
    onStateChange.mockClear()
    pending.reject(new Error('late failure'))
    await Promise.resolve()
    controller.copy()

    expect(writeText).toHaveBeenCalledOnce()
    expect(onStateChange).not.toHaveBeenCalled()
    expect(onCopy).not.toHaveBeenCalled()
    expect(onCopyError).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('disposes completed feedback timers without notifying the former owner', async () => {
    clipboard()
    const { controller, onStateChange } = createController()
    controller.copy()
    await Promise.resolve()
    expect(vi.getTimerCount()).toBe(1)
    controller.dispose()
    controller.dispose()
    onStateChange.mockClear()
    vi.runAllTimers()

    expect(vi.getTimerCount()).toBe(0)
    expect(onStateChange).not.toHaveBeenCalled()
  })
})
