import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastTimer, bindToastTimer } from '../toast-timer.js'

beforeEach(() => vi.useFakeTimers())
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.replaceChildren() })

describe('ToastTimer', () => {
  it('expires once and cannot be restarted by an unrelated resume', () => {
    const expire = vi.fn()
    const timer = new ToastTimer(expire)
    timer.start(1000)
    vi.advanceTimersByTime(1000)
    timer.resume('hover')
    vi.runAllTimers()
    expect(expire).toHaveBeenCalledOnce()
    expect(timer.remainingTime).toBe(0)
  })

  it('preserves remaining time until every independent pause reason clears', () => {
    const expire = vi.fn()
    const timer = new ToastTimer(expire)
    timer.start(1000)
    vi.advanceTimersByTime(300)
    timer.pause('hover')
    timer.pause('focus')
    timer.pause('focus')
    vi.advanceTimersByTime(5000)
    timer.resume('hover')
    expect(timer.paused).toBe(true)
    expect(timer.remainingTime).toBe(700)
    timer.resume('focus')
    vi.advanceTimersByTime(699)
    expect(expire).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(expire).toHaveBeenCalledOnce()
  })

  it('replaces a countdown, keeps active pause reasons, and cancels on stop', () => {
    const expire = vi.fn()
    const timer = new ToastTimer(expire)
    timer.start(100)
    timer.pause('hidden')
    timer.start(200)
    vi.advanceTimersByTime(1000)
    expect(expire).not.toHaveBeenCalled()
    timer.resume('hidden')
    vi.advanceTimersByTime(199)
    expect(expire).not.toHaveBeenCalled()
    timer.stop()
    timer.resume('hidden')
    vi.runAllTimers()
    expect(expire).not.toHaveBeenCalled()
  })

  it.each([0, -1, Infinity, NaN])('treats %s as a persistent toast', duration => {
    const expire = vi.fn()
    new ToastTimer(expire).start(duration)
    vi.runAllTimers()
    expect(expire).not.toHaveBeenCalled()
  })

  it('still expires when paused after its deadline before the callback runs', () => {
    const expire = vi.fn()
    const timer = new ToastTimer(expire)
    timer.start(100)
    vi.setSystemTime(Date.now() + 100)
    timer.pause('hover')
    timer.resume('hover')
    vi.runAllTimers()
    expect(expire).toHaveBeenCalledOnce()
  })
})

describe('bindToastTimer', () => {
  it('pauses and resumes across hover, internal focus moves, visibility changes, and disposal', () => {
    const expire = vi.fn()
    const timer = new ToastTimer(expire)
    const toast = document.createElement('div')
    const first = document.createElement('button')
    const second = document.createElement('button')
    const outside = document.createElement('button')
    toast.append(first, second)
    document.body.append(toast, outside)

    timer.start(1000)
    const dispose = bindToastTimer(toast, timer)
    expect(toast.hasAttribute('data-paused')).toBe(false)

    vi.advanceTimersByTime(300)
    toast.dispatchEvent(new Event('pointerenter'))
    expect(toast.hasAttribute('data-paused')).toBe(true)
    vi.advanceTimersByTime(2000)
    expect(expire).not.toHaveBeenCalled()

    first.focus()
    toast.dispatchEvent(new Event('pointerleave'))
    expect(toast.hasAttribute('data-paused')).toBe(true)

    second.focus()
    expect(toast.hasAttribute('data-paused')).toBe(true)

    outside.focus()
    expect(toast.hasAttribute('data-paused')).toBe(false)

    vi.advanceTimersByTime(200)
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(toast.hasAttribute('data-paused')).toBe(true)
    vi.advanceTimersByTime(2000)
    expect(expire).not.toHaveBeenCalled()

    hidden.mockReturnValue(false)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(toast.hasAttribute('data-paused')).toBe(false)

    dispose()
    expect(toast.hasAttribute('data-paused')).toBe(true)
    vi.advanceTimersByTime(5000)
    expect(expire).not.toHaveBeenCalled()

    const rebind = bindToastTimer(toast, timer)
    expect(toast.hasAttribute('data-paused')).toBe(false)
    vi.advanceTimersByTime(499)
    expect(expire).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(expire).toHaveBeenCalledOnce()
    rebind()
  })

  it('starts paused when already focused or when the document is hidden', () => {
    const expire = vi.fn()
    const timer = new ToastTimer(expire)
    const toast = document.createElement('div')
    const button = document.createElement('button')
    toast.append(button)
    document.body.append(toast)

    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
    button.focus()
    timer.start(500)
    const dispose = bindToastTimer(toast, timer)
    expect(timer.paused).toBe(true)
    expect(toast.hasAttribute('data-paused')).toBe(true)
    vi.advanceTimersByTime(2000)
    expect(expire).not.toHaveBeenCalled()
    dispose()
  })
})
