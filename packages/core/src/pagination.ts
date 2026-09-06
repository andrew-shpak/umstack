export type PaginationItem = number | 'start-ellipsis' | 'end-ellipsis'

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
