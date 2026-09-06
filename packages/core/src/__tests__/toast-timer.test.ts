import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastTimer } from '../toast-timer.js'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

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
