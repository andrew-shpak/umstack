import { afterEach, expect, it, vi } from 'vitest'
import { createMediaQuery } from '../media-query.js'

afterEach(() => vi.unstubAllGlobals())

it.each(['window', 'matchMedia'])('provides the fallback when %s is unavailable', api => {
  vi.stubGlobal(api, undefined)
  const query = createMediaQuery('(min-width: 40rem)', true)
  const listener = vi.fn()
  expect(query.getSnapshot()).toBe(true)
  query.subscribe(listener)()
  expect(listener).toHaveBeenCalledExactlyOnceWith(true)
})

it('shares the query list between snapshots and subscribers, and removes individual subscriptions', () => {
  const result = Object.assign(new EventTarget(), { matches: false })
  const matchMedia = vi.fn(() => result)
  vi.stubGlobal('matchMedia', matchMedia)
  const query = createMediaQuery('(min-width: 40rem)')
  const first = vi.fn()
  const second = vi.fn()
  const stopFirst = query.subscribe(first)
  const stopSecond = query.subscribe(second)
  expect(first).toHaveBeenCalledExactlyOnceWith(false)
  expect(second).toHaveBeenCalledExactlyOnceWith(false)

  stopFirst()
  result.matches = true
  result.dispatchEvent(new Event('change'))
  expect(query.getSnapshot()).toBe(true)
  expect(first).toHaveBeenCalledTimes(1)
  expect(second).toHaveBeenLastCalledWith(true)
  expect(matchMedia).toHaveBeenCalledExactlyOnceWith('(min-width: 40rem)')
  stopSecond()
})
