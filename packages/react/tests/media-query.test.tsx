import { act, StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { mediaQueryContract } from '../../core/test-support/media-query-contract.js'
import { useMediaQuery, useReducedMotion } from '../src/media-query.js'

const testGlobal = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
beforeEach(() => { testGlobal.IS_REACT_ACT_ENVIRONMENT = true })
afterEach(() => { delete testGlobal.IS_REACT_ACT_ENVIRONMENT })

function Example() {
  return <output>{String(useReducedMotion())}</output>
}

mediaQueryContract(async host => {
  const root = createRoot(host)
  await act(() => root.render(<StrictMode><Example /></StrictMode>))
  return {
    flush: () => act(async () => {}),
    destroy: () => act(() => root.unmount()),
  }
})

it('hydrates with the server fallback and replaces the subscription when its query changes', async () => {
  const firstQuery = '(min-width: 40rem)'
  const secondQuery = '(pointer: coarse)'
  const firstMedia = Object.assign(new EventTarget(), { matches: false })
  const secondMedia = Object.assign(new EventTarget(), { matches: true })
  const removed = vi.spyOn(firstMedia, 'removeEventListener')
  const matchMedia = vi.fn((query: string) => query === firstQuery ? firstMedia : secondMedia)
  vi.stubGlobal('matchMedia', matchMedia)
  const onRecoverableError = vi.fn()
  const host = document.createElement('div')
  document.body.append(host)
  let root: ReturnType<typeof hydrateRoot> | undefined

  function Responsive({ query }: { query: string }) {
    return <output>{String(useMediaQuery(query, true))}</output>
  }

  try {
    host.innerHTML = renderToString(<Responsive query={firstQuery} />)
    const output = host.firstElementChild
    expect(output?.textContent).toBe('true')
    expect(matchMedia).not.toHaveBeenCalled()
    await act(() => { root = hydrateRoot(host, <Responsive query={firstQuery} />, { onRecoverableError }) })
    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(host.firstElementChild).toBe(output)
    expect(output?.textContent).toBe('false')

    await act(() => root!.render(<Responsive query={secondQuery} />))
    expect(output?.textContent).toBe('true')
    expect(removed).toHaveBeenCalledOnce()
    expect(matchMedia).toHaveBeenLastCalledWith(secondQuery)
  } finally {
    await act(() => root?.unmount())
    host.remove()
    vi.unstubAllGlobals()
  }
})
