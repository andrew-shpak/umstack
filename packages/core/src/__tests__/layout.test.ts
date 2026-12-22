import { afterEach, describe, expect, it, vi } from 'vitest'
import { cssLength, observeScrollShadow, tooltipPlacementSide, updateScrollShadow } from '../layout.js'

afterEach(() => vi.unstubAllGlobals())

it('maps tooltip placements to their anchor side', () => {
  expect([
    'top', 'top-start', 'top-end',
    'bottom', 'bottom-start', 'bottom-end',
    'left', 'left-start', 'left-end',
    'right', 'right-start', 'right-end',
  ].map(tooltipPlacementSide)).toEqual([
    'top', 'top', 'top',
    'bottom', 'bottom', 'bottom',
    'left', 'left', 'left',
    'right', 'right', 'right',
  ])
})

it('normalizes numeric dimensions without changing CSS expressions', () => {
  expect([24, '40', 0, '0', '1.5rem', 'calc(100% - 1px)', '', '  ', null, undefined, Infinity].map(cssLength))
    .toEqual(['24px', '40px', '0px', '0px', '1.5rem', 'calc(100% - 1px)', undefined, undefined, undefined, undefined, undefined])
})

describe('scroll shadows', () => {
  it('handles vertical edges, subpixel tolerance, and content that fits', () => {
    const node = document.createElement('div')
    Object.defineProperties(node, { scrollHeight: { value: 300, configurable: true }, clientHeight: { value: 100 } })
    for (const [position, expected] of [[0, 'end'], [1, 'end'], [80, 'both'], [199.5, 'start'], [205, 'start']] as const) {
      node.scrollTop = position
      updateScrollShadow(node)
      expect(node.dataset.scroll).toBe(expected)
    }
    node.scrollTop = 0
    Object.defineProperty(node, 'scrollHeight', { value: 100 })
    updateScrollShadow(node)
    expect(node.hasAttribute('data-scroll')).toBe(false)
  })

  it('handles horizontal scrolling in both text directions', () => {
    const node = document.createElement('div')
    Object.defineProperties(node, { scrollWidth: { value: 300 }, clientWidth: { value: 100 } })
    for (const direction of [1, -1]) {
      for (const [position, expected] of [[0, 'end'], [100, 'both'], [200, 'start']] as const) {
        node.scrollLeft = position * direction
        updateScrollShadow(node, 'horizontal')
        expect(node.dataset.scroll).toBe(expected)
      }
    }
  })

  it('updates after resizing, content insertion, and scrolling and cleans up all observers', async () => {
    let resize!: () => void
    const observe = vi.fn()
    const disconnect = vi.fn()
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: () => void) { resize = callback }
      observe = observe
      disconnect = disconnect
    })
    const node = document.createElement('div')
    let height = 100
    Object.defineProperties(node, { scrollHeight: { get: () => height }, clientHeight: { value: 100 } })
    const cleanup = observeScrollShadow(node)
    expect(node.dataset.scroll).toBeUndefined()
    height = 300
    resize()
    expect(node.dataset.scroll).toBe('end')
    node.scrollTop = 100
    node.dispatchEvent(new Event('scroll'))
    expect(node.dataset.scroll).toBe('both')
    const content = document.createElement('div')
    node.append(content)
    await Promise.resolve()
    expect(observe).toHaveBeenCalledWith(content)
    cleanup()
    const calls = observe.mock.calls.length
    node.scrollTop = 200
    node.dispatchEvent(new Event('scroll'))
    node.append(document.createElement('div'))
    await Promise.resolve()
    expect(node.dataset.scroll).toBe('both')
    expect(observe).toHaveBeenCalledTimes(calls)
    expect(disconnect).toHaveBeenCalledOnce()
  })

  it('keeps resize subscriptions for unchanged children and releases removed children', async () => {
    const observe = vi.fn(), unobserve = vi.fn(), disconnect = vi.fn()
    vi.stubGlobal('ResizeObserver', class {
      observe = observe
      unobserve = unobserve
      disconnect = disconnect
    })
    const node = document.createElement('div')
    const first = document.createElement('div'), second = document.createElement('div')
    const text = document.createTextNode('initial')
    first.append(text)
    node.append(first, second)
    const cleanup = observeScrollShadow(node)
    expect(observe.mock.calls).toEqual([[node], [first], [second]])
    text.data = 'updated'
    await Promise.resolve()
    expect(observe).toHaveBeenCalledTimes(3)
    const third = document.createElement('div')
    node.append(third)
    first.remove()
    await Promise.resolve()
    expect(observe.mock.calls).toEqual([[node], [first], [second], [third]])
    expect(unobserve.mock.calls).toEqual([[first]])
    expect(disconnect).not.toHaveBeenCalled()
    cleanup()
    expect(disconnect).toHaveBeenCalledOnce()
  })

  it('writes shadow attributes only when the visible edges change', async () => {
    const node = document.createElement('div')
    Object.defineProperties(node, { scrollHeight: { value: 300 }, clientHeight: { value: 100 } })
    const mutations = vi.fn()
    const observer = new MutationObserver(mutations)
    observer.observe(node, { attributes: true, attributeFilter: ['data-scroll'] })
    try {
      updateScrollShadow(node)
      await Promise.resolve()
      expect(mutations).toHaveBeenCalledOnce()
      mutations.mockClear()
      for (const position of [2, 50, 100, 150]) { node.scrollTop = position; updateScrollShadow(node) }
      await Promise.resolve()
      expect(mutations).toHaveBeenCalledOnce()
      expect(mutations.mock.calls[0]![0]).toHaveLength(1)
      expect(node.dataset.scroll).toBe('both')
    } finally { observer.disconnect() }
  })
})
