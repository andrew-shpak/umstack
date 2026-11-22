import { expect, it, vi } from 'vitest'

interface MediaQueryHarness {
  flush(): void | Promise<void>
  destroy(): void | Promise<void>
}

export function mediaQueryContract(
  mount: (host: HTMLElement) => MediaQueryHarness | Promise<MediaQueryHarness>,
) {
  it('updates reduced motion while mounted and releases the listener on unmount', async () => {
    const result = Object.assign(new EventTarget(), { matches: false })
    const addListener = vi.spyOn(result, 'addEventListener')
    const removeListener = vi.spyOn(result, 'removeEventListener')
    const matchMedia = vi.fn(() => result)
    vi.stubGlobal('matchMedia', matchMedia)
    const host = document.createElement('div')
    document.body.append(host)
    let harness: MediaQueryHarness | undefined

    try {
      harness = await mount(host)
      await harness.flush()
      expect(host.textContent).toBe('false')
      expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
      result.matches = true
      result.dispatchEvent(new Event('change'))
      await harness.flush()
      expect(host.textContent).toBe('true')
    } finally {
      await harness?.destroy()
      host.remove()
      vi.unstubAllGlobals()
    }

    const calls = addListener.mock.calls
    expect(calls.length).toBeGreaterThan(0)
    expect(removeListener.mock.calls).toEqual(calls)
  })
}
