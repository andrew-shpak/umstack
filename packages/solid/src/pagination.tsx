import { createComputed, createMemo, createSignal, For, onCleanup, Show, splitProps, untrack } from 'solid-js'
import type { JSX } from 'solid-js'
import { clampPage, cls, pageCount, paginationControls, paginationKeyTarget, paginationTarget } from '@umstack/core'
import type { PaginationControl, PaginationOptions } from '@umstack/core'
import { callHandler } from './events.js'
import '@umstack/core/css/pagination'

export interface PaginationProps extends PaginationOptions, Omit<JSX.HTMLAttributes<HTMLElement>, 'children' | 'color' | 'onChange' | 'onKeyDown'> {
  onPageChange?: (page: number) => void
  onKeyDown?: JSX.EventHandlerUnion<HTMLElement, KeyboardEvent>
  renderItem?: (item: PaginationControl) => JSX.Element
  renderSummary?: (page: number, total: number) => JSX.Element
}
export type { PaginationControl, PaginationControlValue } from '@umstack/core'

export function Pagination(props: PaginationProps) {
  const [options, local, rest] = splitProps(props,
    ['total', 'page', 'defaultPage', 'siblings', 'boundaries', 'dotsJump', 'disabled', 'showControls', 'loop', 'compact', 'size', 'color', 'radius', 'label', 'getItemAriaLabel', 'classNames'],
    ['class', 'ref', 'onPageChange', 'onKeyDown', 'renderItem', 'renderSummary', 'aria-label'])
  const [value, setValue] = createSignal(untrack(() => options.defaultPage ?? 1))
  const total = createMemo(() => pageCount(options.total))
  const page = createMemo(() => clampPage(options.page ?? value(), total()))
  const controls = createMemo(() => new Map(paginationControls({ ...options, page: page() }).map(item => [item.value, item])))
  let nav: HTMLElement | undefined
  let disposed = false
  onCleanup(() => { disposed = true })
  const focusCurrent = () => {
    if (disposed || !nav?.isConnected) return
    const target = nav.querySelector<HTMLButtonElement>('button[aria-current="page"]:not(:disabled)')
      ?? nav.querySelector<HTMLButtonElement>('button:not(:disabled)')
    target?.focus()
  }
  // Computations run before DOM render effects remove or disable a focused control.
  createComputed(() => {
    controls()
    const focused = nav?.contains(document.activeElement) ? document.activeElement as HTMLElement : undefined
    if (focused) queueMicrotask(() => {
      if ((!nav?.contains(focused) || focused.matches(':disabled'))
        && (document.activeElement === document.body || document.activeElement === focused)) focusCurrent()
    })
  })
  function select(target: number, focus = false) {
    if (options.disabled) return
    const next = paginationTarget(target, total(), options.loop)
    if (next !== page()) {
      if (options.page === undefined) setValue(next)
      local.onPageChange?.(next)
    }
    if (focus) queueMicrotask(focusCurrent)
  }
  const keydown: JSX.EventHandler<HTMLElement, KeyboardEvent> = event => {
    callHandler(local.onKeyDown, event)
    if (options.disabled || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const target = paginationKeyTarget(event.key, page(), total(), getComputedStyle(nav!).direction === 'rtl')
    if (target === undefined) return
    event.preventDefault()
    select(target, true)
  }
  return (
    <nav {...rest} ref={node => { nav = node; if (typeof local.ref === 'function') local.ref(node) }}
      class={cls('pagination', options.classNames?.base, local.class)} aria-label={local['aria-label'] ?? options.label ?? 'Pagination'}
      data-size={options.size} data-color={options.color} data-radius={options.radius} onKeyDown={keydown}>
      <For each={[...controls().keys()]}>{key => {
        // Keep the last model while a disappearing keyed control is being disposed.
        const item = createMemo<PaginationControl>(previous => controls().get(key) ?? previous!, controls().get(key)!)
        return <>
          <Show when={options.compact && key === 'next'}>
            <span class={cls('pagination-summary', options.classNames?.summary)} aria-live="polite" aria-atomic="true">
              {local.renderSummary ? local.renderSummary(page(), total()) : `${page()} / ${total()}`}
            </span>
          </Show>
          <button type="button" class={cls('pagination-item', options.classNames?.item, key === 'previous' ? options.classNames?.previous : key === 'next' ? options.classNames?.next : undefined)}
            data-control={key} aria-label={item().label} aria-current={item().selected ? 'page' : undefined} disabled={item().disabled} onClick={() => select(item().page)}>
            {local.renderItem ? local.renderItem(item()) : <span classList={{ 'pagination-chevron': key === 'previous' || key === 'next' }}>{item().text}</span>}
          </button>
        </>
      }}</For>
    </nav>
  )
}
