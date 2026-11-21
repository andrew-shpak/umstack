import { createEffect, createMemo, createSignal, For, merge, omit, onCleanup, Show, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'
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
  const rest = omit(props, 'total', 'page', 'defaultPage', 'siblings', 'boundaries', 'dotsJump', 'disabled', 'showControls', 'loop', 'compact', 'size', 'color', 'radius', 'label', 'getItemAriaLabel', 'classNames', 'class', 'ref', 'onPageChange', 'onKeyDown', 'renderItem', 'renderSummary', 'aria-label')
  const [value, setValue] = createSignal(untrack(() => props.defaultPage ?? 1))
  const total = createMemo(() => pageCount(props.total))
  const page = createMemo(() => clampPage(props.page ?? value(), total()))
  const options = merge(props, { get page() { return page() } })
  const controls = createMemo(() => new Map(paginationControls(options).map(item => [item.value, item])))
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
  createEffect(() => {
    controls()
    return nav?.contains(document.activeElement) ? document.activeElement as HTMLElement : undefined
  }, focused => {
    if (focused) queueMicrotask(() => {
      if ((!nav?.contains(focused) || focused.matches(':disabled'))
        && (document.activeElement === document.body || document.activeElement === focused)) focusCurrent()
    })
  })
  function select(target: number, focus = false) {
    if (props.disabled) return
    const next = paginationTarget(target, total(), props.loop)
    if (next !== page()) {
      if (props.page === undefined) setValue(next)
      props.onPageChange?.(next)
    }
    if (focus) queueMicrotask(focusCurrent)
  }
  const keydown: JSX.EventHandler<HTMLElement, KeyboardEvent> = event => {
    callHandler(props.onKeyDown, event)
    if (props.disabled || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const target = paginationKeyTarget(event.key, page(), total(), getComputedStyle(nav!).direction === 'rtl')
    if (target === undefined) return
    event.preventDefault()
    select(target, true)
  }
  return (
    <nav {...rest} ref={node => { nav = node; if (typeof props.ref === 'function') props.ref(node) }}
      class={['pagination', props.classNames?.base, props.class]} aria-label={props['aria-label'] ?? props.label ?? 'Pagination'}
      data-size={props.size} data-color={props.color} data-radius={props.radius} onKeyDown={keydown}>
      <For each={[...controls().keys()]}>{key => {
        // Keep the last model while a disappearing keyed control is being disposed.
        const item = createMemo<PaginationControl>(previous => controls().get(key) ?? previous!)
        return <>
          <Show when={props.compact && key === 'next'}>
            <span class={cls('pagination-summary', props.classNames?.summary)} aria-live="polite" aria-atomic="true">
              {props.renderSummary ? props.renderSummary(page(), total()) : `${page()} / ${total()}`}
            </span>
          </Show>
          <button type="button" class={cls('pagination-item', props.classNames?.item, key === 'previous' ? props.classNames?.previous : key === 'next' ? props.classNames?.next : undefined)}
            data-control={key} aria-label={item().label} aria-current={item().selected ? 'page' : undefined} disabled={item().disabled} onClick={() => select(item().page)}>
            {props.renderItem ? props.renderItem(item()) : <span class={{ 'pagination-chevron': key === 'previous' || key === 'next' }}>{item().text}</span>}
          </button>
        </>
      }}</For>
    </nav>
  )
}
