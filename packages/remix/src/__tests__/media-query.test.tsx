import { createRoot } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { renderToString } from '@remix-run/component/server'
import { expect, it, vi } from 'vitest'
import { useReducedMotion } from '../media-query.js'

function Example(handle: Handle) {
  const reduced = useReducedMotion(handle)
  return () => <output>{String(reduced())}</output>
}

it('renders changes until the handle is disposed', () => {
  const media = Object.assign(new EventTarget(), { matches: false })
  const added = vi.spyOn(media, 'addEventListener')
  const removed = vi.spyOn(media, 'removeEventListener')
  vi.stubGlobal('matchMedia', () => media)
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  try {
    root.render(<Example />)
    root.flush()
    expect(host.textContent).toBe('false')
    media.matches = true
    media.dispatchEvent(new Event('change'))
    root.flush()
    expect(host.textContent).toBe('true')
  } finally {
    root.dispose()
    host.remove()
    vi.unstubAllGlobals()
  }
  expect(added.mock.calls).toHaveLength(1)
  expect(removed.mock.calls).toEqual(added.mock.calls)
})

it('keeps reduced motion enabled on the server without reading browser state', async () => {
  const matchMedia = vi.fn()
  vi.stubGlobal('matchMedia', matchMedia)
  try {
    expect(await renderToString(<Example />)).toContain('<output>true</output>')
    expect(matchMedia).not.toHaveBeenCalled()
  } finally {
    vi.unstubAllGlobals()
  }
})
