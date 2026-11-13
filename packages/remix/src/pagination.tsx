import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { clampPage, cls, pageCount, paginationControls, paginationKeyTarget, paginationTarget } from '@umstack/core'
import type { PaginationControl, PaginationOptions } from '@umstack/core'
import '@umstack/core/css/pagination'

export interface PaginationProps extends PaginationOptions {
  class?: string
  onPageChange?: (page: number) => void
  renderItem?: (item: PaginationControl) => RemixNode
  renderSummary?: (page: number, total: number) => RemixNode
}

export function Pagination(handle: Handle<PaginationProps & { setup?: Partial<PaginationProps> }>) {
  const props = handle.props.setup ?? {}

  let value = props.defaultPage ?? 1
  let initialized = false
  let nav: HTMLElement | undefined
  const focusCurrent = () => {
    if (!nav?.isConnected) return
    const target = nav.querySelector<HTMLButtonElement>('button[aria-current="page"]:not(:disabled)')
      ?? nav.querySelector<HTMLButtonElement>('button:not(:disabled)')
    target?.focus()
  }
  return () => {
    const current = handle.props

    if (!initialized) { value = current.defaultPage ?? value; initialized = true }
    const total = pageCount(current.total)
    const page = clampPage(current.page ?? value, total)
    const focused = nav?.contains(document.activeElement) ? document.activeElement as HTMLElement : undefined
    if (focused) handle.queueTask(() => {
      if (nav && (!nav.contains(focused) || focused.matches(':disabled'))
        && (document.activeElement === document.body || document.activeElement === focused)) focusCurrent()
    })
    const select = (target: number, focus = false) => {
      if (current.disabled) return
      const next = paginationTarget(target, total, current.loop)
      if (focus) handle.queueTask(focusCurrent)
      if (next === page) return
      if (current.page === undefined) { value = next; handle.update() }
      current.onPageChange?.(next)
    }
    const items = paginationControls({ ...current, page })
    const button = (item: PaginationControl) => (
      <button key={item.value} type="button"
        class={cls('pagination-item', current.classNames?.item,
          item.value === 'previous' ? current.classNames?.previous : item.value === 'next' ? current.classNames?.next : undefined)}
        data-control={item.value} aria-label={item.label} aria-current={item.selected ? 'page' : undefined}
        disabled={item.disabled || undefined} mix={[on('click', () => select(item.page))]}>
        {current.renderItem ? current.renderItem(item) : <span class={item.value === 'previous' || item.value === 'next' ? 'pagination-chevron' : undefined}>{item.text}</span>}
      </button>
    )
    return (
      <nav class={cls('pagination', current.classNames?.base, current.class)} aria-label={current.label ?? 'Pagination'}
        data-size={current.size} data-color={current.color} data-radius={current.radius}
        mix={[ref((node: HTMLElement, signal) => {
          nav = node
          signal.addEventListener('abort', () => { if (nav === node) nav = undefined }, { once: true })
        }), on('keydown', (event) => {
          if (current.disabled || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
          const next = paginationKeyTarget(event.key, page, total, getComputedStyle(event.currentTarget as HTMLElement).direction === 'rtl')
          if (next === undefined) return
          event.preventDefault()
          select(next, true)
        })]}>
        {items.map(item => item.value === 'next' && current.compact
          ? [<span key="summary" class={cls('pagination-summary', current.classNames?.summary)} aria-live="polite" aria-atomic="true">
            {current.renderSummary ? current.renderSummary(page, total) : `${page} / ${total}`}
          </span>, button(item)]
          : button(item))}
      </nav>
    )
  }
}
