import { createApp, h, reactive } from 'vue'
import { mount, unmount } from 'svelte'
import { Pagination } from '@umstack/vue/pagination'
import type { PaginationControl } from '@umstack/vue/pagination'
import SveltePaginationExample from './SveltePaginationExample.svelte'

export function mountVuePagination(container: HTMLElement): () => void {
  const state = reactive({ page: 5, total: 20, requests: 0, requested: 5, accept: true, disabled: false, compact: false, rtl: false })
  const app = createApp({
    render: () => h('form', { 'data-pagination-demo': 'Vue', onSubmit: (event: SubmitEvent) => event.preventDefault() }, [
      h('label', [h('input', { type: 'checkbox', checked: state.accept,
        onChange: (event: Event) => { state.accept = (event.target as HTMLInputElement).checked } }), ' Accept page changes']),
      h('div', { class: 'showcase__row' }, [
        h('button', { type: 'button', onClick: () => { state.total = state.total === 20 ? 3 : 20 } }, 'Change page count'),
        h('button', { type: 'button', onClick: () => { state.disabled = !state.disabled } }, 'Toggle disabled'),
        h('button', { type: 'button', onClick: () => { state.compact = !state.compact } }, 'Toggle compact'),
        h('button', { type: 'button', onClick: () => { state.rtl = !state.rtl } }, 'Toggle direction'),
      ]),
      h(Pagination, { total: state.total, page: state.page, label: 'Vue pages', showControls: true, loop: true,
        dotsJump: 3, size: 'lg', color: 'success', radius: 'full', disabled: state.disabled, compact: state.compact,
        dir: state.rtl ? 'rtl' : 'ltr', onPageChange: (page: number) => {
          state.requests++; state.requested = page
          if (state.accept) state.page = page
        } }, {
        item: ({ item }: { item: PaginationControl }) => typeof item.value === 'number' ? h('strong', `Ch. ${item.page}`)
          : h('span', { class: item.value === 'previous' || item.value === 'next' ? 'pagination-chevron' : undefined }, item.text),
        summary: ({ page, total }: { page: number; total: number }) => `Chapter ${page} of ${total}`,
      }),
      h('output', { 'aria-live': 'polite' }, `Requested ${state.requested}; accepted ${state.page}; changes ${state.requests}`),
    ]),
  })
  app.mount(container)
  return () => app.unmount()
}

export function mountSveltePagination(container: HTMLElement): () => void {
  const app = mount(SveltePaginationExample, { target: container })
  return () => { void unmount(app) }
}
