import { createSignal, flush as flushSolid } from 'solid-js'
import { render } from '@solidjs/web'
import { afterEach, expect, it, vi } from 'vitest'
import { paginationContract } from '../../core/test-support/pagination-contract.js'
import { Pagination } from '../src/pagination.js'
import type { PaginationProps } from '../src/pagination.js'

paginationContract('Solid', async initial => {
  const container = document.createElement('div'); document.body.append(container)
  const [props, setProps] = createSignal({ ...initial })
  const destroy = render(() => <Pagination {...props()} />, container)
  const flush = async () => { await Promise.resolve(); await Promise.resolve() }
  await flush()
  return { container, flush, destroy, update: async next => { setProps(previous => ({ ...previous, ...next })); await flush() } }
})

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })
it('renders current custom content and accepts controlled changes without replacing retained buttons', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const [page, setPage] = createSignal(2)
  const change = vi.fn((next: number) => setPage(next))
  cleanup = render(() => <Pagination total={5} page={page()} onPageChange={change} renderItem={item => <strong>Chapter {item.page}</strong>} />, container)
  const next = container.querySelector<HTMLButtonElement>('[data-control="3"]')!
  next.click(); await Promise.resolve()
  expect(page()).toBe(3)
  expect(change).toHaveBeenCalledExactlyOnceWith(3)
  expect(container.querySelector('[aria-current]')).toBe(next)
  expect(next.textContent).toBe('Chapter 3')
})

it('uses current bound keyboard handlers and preserves native cancellation', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const change = vi.fn()
  const bound = vi.fn((cancel: boolean, event: KeyboardEvent) => { if (cancel) event.preventDefault() })
  const [props, setProps] = createSignal<PaginationProps>({ total: 5, compact: true, onPageChange: change, onKeyDown: [bound, true] })
  cleanup = render(() => <Pagination {...props()} renderSummary={(page, total) => `${page} of ${total}`} />, container)
  const nav = container.querySelector('nav')!
  nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }))
  expect(bound).toHaveBeenCalledOnce()
  expect(change).not.toHaveBeenCalled()
  setProps(previous => ({ ...previous, onKeyDown: [bound, false] }))
  flushSolid()
  nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }))
  await Promise.resolve()
  expect(change).toHaveBeenCalledExactlyOnceWith(5)
  expect(container.querySelector('[aria-live]')?.textContent).toBe('5 of 5')
})
