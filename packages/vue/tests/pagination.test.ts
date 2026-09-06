import { createApp, h, nextTick, shallowReactive } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import { paginationContract } from '../../core/test-support/pagination-contract.js'
import { Pagination } from '../src/pagination.js'
import type { PaginationControl } from '../src/pagination.js'

paginationContract('Vue', async initial => {
  const container = document.createElement('div')
  document.body.append(container)
  const props = shallowReactive({ ...initial })
  const app = createApp({ render: () => h(Pagination, props) })
  app.mount(container)
  await nextTick()
  return { container, update: async next => { Object.assign(props, next); await nextTick() },
    flush: async () => { await nextTick(); await nextTick() }, destroy: () => app.unmount() }
})

const cleanup: (() => void)[] = []
afterEach(() => { cleanup.splice(0).forEach(fn => fn()); document.body.replaceChildren() })
it('supports v-model:page and content slots without losing button semantics', async () => {
  const state = shallowReactive({ page: 2 })
  const changed = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const app = createApp({ render: () => h(Pagination, { total: 5, page: state.page,
    'onUpdate:page': (page: number) => { state.page = page }, onPageChange: changed }, {
    item: ({ item }: { item: PaginationControl }) => h('strong', `Chapter ${item.page}`),
  }) })
  cleanup.push(() => app.unmount())
  app.mount(container)
  container.querySelector<HTMLButtonElement>('[aria-label="Page 3"]')!.click()
  await nextTick()
  expect(state.page).toBe(3)
  expect(changed).toHaveBeenCalledExactlyOnceWith(3)
  expect(container.querySelector('[aria-current] strong')?.textContent).toBe('Chapter 3')
})

it('renders a custom live summary and honors a consumer keyboard cancellation', async () => {
  const container = document.createElement('div')
  document.body.append(container)
  const change = vi.fn()
  const app = createApp({ render: () => h(Pagination, { total: 5, compact: true, onPageChange: change,
    onKeydown: (event: KeyboardEvent) => event.preventDefault() }, {
    summary: ({ page, total }: { page: number; total: number }) => `${page} of ${total}`,
  }) })
  cleanup.push(() => app.unmount())
  app.mount(container)
  const nav = container.querySelector('nav')!
  nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }))
  await nextTick()
  expect(change).not.toHaveBeenCalled()
  expect(container.querySelector('[aria-live]')?.textContent).toBe('1 of 5')
})
