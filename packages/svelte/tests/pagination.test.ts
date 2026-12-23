import { flushSync, mount, tick, unmount } from 'svelte'
import { afterEach, expect, it, vi } from 'vitest'
import { paginationContract } from '../../core/test-support/pagination-contract.js'
import Harness from './PaginationHarness.svelte'
import type { PaginationProps } from '../src/pagination.js'

const flush = async () => { flushSync(); await tick(); flushSync(); await tick() }
paginationContract('Svelte', async initial => {
  const container = document.createElement('div')
  document.body.append(container)
  const options: PaginationProps = { ...initial }
  const app = mount(Harness, { target: container, props: { initial: options } })
  await flush()
  return { container, update: async next => { app.update({ ...next }); await flush() }, flush,
    destroy: async () => { await unmount(app) } }
})

const cleanup: (() => Promise<void>)[] = []
afterEach(async () => { for (const fn of cleanup.splice(0)) await fn(); document.body.replaceChildren() })
it('supports custom snippets without losing native button semantics', async () => {
  const container = document.createElement('div')
  document.body.append(container)
  const change = vi.fn()
  const app = mount(Harness, { target: container, props: { initial: { total: 5, onPageChange: change }, custom: true } })
  cleanup.push(() => unmount(app))
  await flush()
  container.querySelector<HTMLButtonElement>('[aria-label="Page 3"]')!.click()
  await flush()
  expect(change).toHaveBeenCalledExactlyOnceWith(3)
  expect(container.querySelector('[aria-current] strong')?.textContent).toBe('Chapter 3')
  app.update({ compact: true })
  await flush()
  expect(container.querySelector('[aria-live]')?.textContent).toBe('3 of 5')
})

it('honors a consumer keyboard cancellation', async () => {
  const container = document.createElement('div')
  document.body.append(container)
  const change = vi.fn()
  const app = mount(Harness, { target: container, props: { initial: { total: 5, onPageChange: change,
    onkeydown: (event: KeyboardEvent) => event.preventDefault() } } })
  cleanup.push(() => unmount(app))
  await flush()
  container.querySelector('nav')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }))
  await flush()
  expect(change).not.toHaveBeenCalled()
})

it('marks only the previous and next text as mirrored chevrons', async () => {
  const container = document.createElement('div')
  document.body.append(container)
  const app = mount(Harness, { target: container, props: { initial: { total: 5, page: 3, showControls: true } } })
  cleanup.push(() => unmount(app))
  await flush()
  const marked = [...container.querySelectorAll('button:has(.pagination-chevron)')].map(button => button.getAttribute('data-control'))
  expect(marked).toEqual(['previous', 'next'])
})
