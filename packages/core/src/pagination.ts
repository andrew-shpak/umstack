import type { Radius, SemanticColor, Size } from './types.js'

export type PaginationItem = number | 'start-ellipsis' | 'end-ellipsis'
export type PaginationControlValue = PaginationItem | 'previous' | 'next'

export interface PaginationOptions {
  total: number
  page?: number
  defaultPage?: number
  siblings?: number
  boundaries?: number
  dotsJump?: number
  disabled?: boolean
  showControls?: boolean
  loop?: boolean
  compact?: boolean
  size?: Size
  color?: SemanticColor
  radius?: Radius
  label?: string
  getItemAriaLabel?: (value: PaginationControlValue, page: number) => string
  classNames?: Partial<Record<'base' | 'item' | 'previous' | 'next' | 'summary', string>>
}

/** Content renderers receive this model; the adapter owns the native button. */
export interface PaginationControl {
  value: PaginationControlValue
  page: number
  text: string
  label: string
  selected: boolean
  disabled: boolean
}

export function paginationTarget(page: number, total: number, loop = false): number {
  total = pageCount(total)
  if (!Number.isFinite(page)) return 1
  page = Math.floor(page)
  return loop ? ((page - 1) % total + total) % total + 1 : clampPage(page, total)
}

export function paginationKeyTarget(key: string, page: number, total: number, rtl = false): number | undefined {
  const step = rtl ? -1 : 1
  return key === 'Home' ? 1 : key === 'End' ? pageCount(total)
    : key === 'ArrowRight' ? page + step : key === 'ArrowLeft' ? page - step : undefined
}

/** Shared render model keeps labels, jumps, and disabled boundaries consistent. */
export function paginationControls(options: PaginationOptions): PaginationControl[] {
  const total = pageCount(options.total)
  const page = clampPage(options.page ?? options.defaultPage ?? 1, total)
  const jump = options.dotsJump === undefined || !Number.isFinite(options.dotsJump)
    ? 5 : Math.max(1, Math.floor(options.dotsJump))
  const control = (value: PaginationControlValue, target: number, text: string, label: string, blocked = false): PaginationControl => {
    target = paginationTarget(target, total, options.loop)
    return { value, page: target, text, label: options.getItemAriaLabel?.(value, target) ?? label,
      selected: value === page, disabled: Boolean(options.disabled || blocked) }
  }
  const result: PaginationControl[] = []
  if (options.showControls || options.compact) result.push(control('previous', page - 1, '‹', 'Previous page', !options.loop && page === 1))
  if (!options.compact) {
    for (const value of paginationItems(total, page, options.siblings, options.boundaries)) {
      result.push(typeof value === 'number' ? control(value, value, String(value), `Page ${value}`)
        : control(value, clampPage(page + (value === 'start-ellipsis' ? -jump : jump), total), '…', value === 'start-ellipsis' ? 'Jump backward' : 'Jump forward'))
    }
  }
  if (options.showControls || options.compact) result.push(control('next', page + 1, '›', 'Next page', !options.loop && page === total))
  return result
}

export function pageCount(total: number): number {
  return Number.isFinite(total) ? Math.max(1, Math.floor(total)) : 1
}

export function clampPage(page: number, total: number): number {
  return Number.isFinite(page) ? Math.min(pageCount(total), Math.max(1, Math.floor(page))) : 1
}

/** A bounded page window, including the first/last boundary pages. */
export function paginationItems(total: number, page: number, siblings = 1, boundaries = 1): PaginationItem[] {
  total = pageCount(total)
  page = clampPage(page, total)
  siblings = Number.isFinite(siblings) ? Math.max(0, Math.floor(siblings)) : 1
  boundaries = Number.isFinite(boundaries) ? Math.max(0, Math.floor(boundaries)) : 1
  const visible = new Set<number>()
  const add = (start: number, end: number) => {
    for (let n = Math.max(1, start); n <= Math.min(total, end); n++) visible.add(n)
  }
  add(1, boundaries)
  add(total - boundaries + 1, total)
  const width = Math.min(total, 2 * siblings + 1)
  const start = Math.max(1, Math.min(page - siblings, total - width + 1))
  add(start, start + width - 1)
  const result: PaginationItem[] = []
  let previous = 0
  for (const n of [...visible].sort((a, b) => a - b)) {
    const gap = n - previous
    if (previous && gap === 2) result.push(previous + 1)
    else if (previous && gap > 2) result.push(n <= page ? 'start-ellipsis' : 'end-ellipsis')
    result.push(n)
    previous = n
  }
  return result
}
