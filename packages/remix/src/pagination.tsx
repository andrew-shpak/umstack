import { on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { clampPage, cls, pageCount, paginationItems } from '@umstack/core'
import type { Size } from '@umstack/core'
import '@umstack/core/css/pagination'

export interface PaginationProps {
  total: number
  page?: number
  defaultPage?: number
  siblings?: number
  boundaries?: number
  disabled?: boolean
  showControls?: boolean
  loop?: boolean
  compact?: boolean
  size?: Size
  label?: string
  class?: string
  onPageChange?: (page: number) => void
}

export function Pagination(handle: Handle, props: Partial<PaginationProps> = {}) {
  let value = props.defaultPage ?? 1
  let initialized = false
  let nav: HTMLElement | undefined
  return (current: PaginationProps) => {
    if (!initialized) { value = current.defaultPage ?? value; initialized = true }
    const total = pageCount(current.total)
    const page = clampPage(current.page ?? value, total)
    const select = (next: number, focus = false) => {
      if (current.disabled) return
      if (current.loop) next = ((next - 1) % total + total) % total + 1
      next = clampPage(next, total)
      if (next === page) return
      if (focus) handle.queueTask(() => nav?.querySelector<HTMLButtonElement>('[aria-current="page"]')?.focus())
      if (current.page === undefined) { value = next; handle.update() }
      current.onPageChange?.(next)
    }
    const button = (next: number, label: string, text: string, blocked = false, selected = false) => (
      <button type="button" class="pagination-item" aria-label={label} aria-current={selected ? 'page' : undefined}
        disabled={current.disabled || blocked || undefined} mix={[on('click', () => select(next))]}>{text}</button>
    )
    const controls = current.showControls || current.compact
    return (
      <nav class={cls('pagination', current.class)} aria-label={current.label ?? 'Pagination'} data-size={current.size}
        mix={[ref((node: HTMLElement) => { nav = node }), on('keydown', (event) => {
          const rtl = getComputedStyle(event.currentTarget as HTMLElement).direction === 'rtl'
          const step = rtl ? -1 : 1
          const next = event.key === 'Home' ? 1 : event.key === 'End' ? total
            : event.key === 'ArrowRight' ? page + step : event.key === 'ArrowLeft' ? page - step : undefined
          if (next === undefined) return
          event.preventDefault()
          select(next, true)
        })]}>
        {controls && button(page - 1, 'Previous page', '‹', !current.loop && page === 1)}
        {current.compact ? <span class="pagination-summary" aria-live="polite">{page} / {total}</span>
          : paginationItems(total, page, current.siblings, current.boundaries).map(item => typeof item === 'number'
            ? button(item, `Page ${item}`, String(item), false, item === page)
            : button(page + (item === 'start-ellipsis' ? -5 : 5), item === 'start-ellipsis' ? 'Jump backward' : 'Jump forward', '…'))}
        {controls && button(page + 1, 'Next page', '›', !current.loop && page === total)}
      </nav>
    )
  }
}
