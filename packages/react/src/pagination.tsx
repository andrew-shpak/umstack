import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type KeyboardEventHandler,
  type ReactNode,
  type Ref,
} from 'react'
import {
  clampPage,
  cls,
  pageCount,
  paginationControls,
  paginationKeyTarget,
  paginationTarget,
} from '@umstack/core'
import type { PaginationControl, PaginationOptions } from '@umstack/core'
import { mergeRefs } from './merge-refs.js'
import '@umstack/core/css/pagination'

export interface PaginationProps
  extends PaginationOptions,
    Omit<HTMLAttributes<HTMLElement>, 'children' | 'color' | 'onChange' | 'onKeyDown'> {
  onPageChange?: (page: number) => void
  onKeyDown?: KeyboardEventHandler<HTMLElement>
  renderItem?: (item: PaginationControl) => ReactNode
  renderSummary?: (page: number, total: number) => ReactNode
  ref?: Ref<HTMLElement>
}

export type { PaginationControl, PaginationControlValue } from '@umstack/core'

export function Pagination({
  total: totalProp,
  page: controlledPage,
  defaultPage,
  siblings,
  boundaries,
  dotsJump,
  disabled,
  showControls,
  loop,
  compact,
  size,
  color,
  radius,
  label,
  getItemAriaLabel,
  classNames,
  className,
  ref,
  onPageChange,
  onKeyDown,
  onFocus,
  onBlur,
  renderItem,
  renderSummary,
  'aria-label': ariaLabel,
  ...rest
}: PaginationProps) {
  const [internalPage, setInternalPage] = useState(() => defaultPage ?? 1)
  const total = pageCount(totalProp)
  const page = clampPage(controlledPage ?? internalPage, total)
  const controls = paginationControls({
    total,
    page,
    siblings,
    boundaries,
    dotsJump,
    disabled,
    showControls,
    loop,
    compact,
    size,
    color,
    radius,
    label,
    getItemAriaLabel,
    classNames,
  })

  const navRef = useRef<HTMLElement | null>(null)
  const focusedControlRef = useRef<HTMLElement | null>(null)
  const pendingFocusRef = useRef(false)

  const focusCurrent = () => {
    const nav = navRef.current
    if (!nav?.isConnected) return
    const target =
      nav.querySelector<HTMLButtonElement>('button[aria-current="page"]:not(:disabled)') ??
      nav.querySelector<HTMLButtonElement>('button:not(:disabled)')
    target?.focus()
  }

  useEffect(() => {
    const nav = navRef.current
    if (!nav?.isConnected) return
    if (pendingFocusRef.current) {
      pendingFocusRef.current = false
      focusCurrent()
      return
    }
    const previous = focusedControlRef.current
    if (!previous) return
    const lostFocus = !nav.contains(previous) || previous.matches(':disabled')
    const active = document.activeElement
    if (lostFocus && (active === document.body || active === null || active === previous)) {
      focusCurrent()
    }
  })

  const select = (target: number, focus = false) => {
    if (disabled) return
    const next = paginationTarget(target, total, loop)
    if (focus) pendingFocusRef.current = true
    if (next !== page) {
      if (controlledPage === undefined) setInternalPage(next)
      onPageChange?.(next)
    } else if (focus) {
      pendingFocusRef.current = false
      focusCurrent()
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event)
    if (disabled || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const nav = navRef.current
    if (!nav) return
    const target = paginationKeyTarget(event.key, page, total, getComputedStyle(nav).direction === 'rtl')
    if (target === undefined) return
    event.preventDefault()
    select(target, true)
  }

  const handleFocus = (event: FocusEvent<HTMLElement>) => {
    onFocus?.(event)
    if (event.target instanceof HTMLElement && navRef.current?.contains(event.target)) {
      focusedControlRef.current = event.target
    }
  }

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    onBlur?.(event)
    const related = event.relatedTarget
    if (!(related instanceof Node) || !navRef.current?.contains(related)) {
      focusedControlRef.current = null
    }
  }

  return (
    <nav
      {...rest}
      ref={mergeRefs(navRef, ref)}
      className={cls('pagination', classNames?.base, className)}
      aria-label={ariaLabel ?? label ?? 'Pagination'}
      data-size={size}
      data-color={color}
      data-radius={radius}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      {controls.map(item => (
        <Fragment key={String(item.value)}>
          {compact && item.value === 'next' && (
            <span
              className={cls('pagination-summary', classNames?.summary)}
              aria-live="polite"
              aria-atomic="true"
            >
              {renderSummary ? renderSummary(page, total) : `${page} / ${total}`}
            </span>
          )}
          <button
            type="button"
            className={cls(
              'pagination-item',
              classNames?.item,
              item.value === 'previous'
                ? classNames?.previous
                : item.value === 'next'
                  ? classNames?.next
                  : undefined,
            )}
            data-control={item.value}
            aria-label={item.label}
            aria-current={item.selected ? 'page' : undefined}
            disabled={item.disabled}
            onClick={() => select(item.page)}
          >
            {renderItem ? (
              renderItem(item)
            ) : (
              <span
                className={
                  item.value === 'previous' || item.value === 'next'
                    ? 'pagination-chevron'
                    : undefined
                }
              >
                {item.text}
              </span>
            )}
          </button>
        </Fragment>
      ))}
    </nav>
  )
}
