import { describe, expect, it } from 'vitest'
import { clampPage, pageCount, paginationItems } from '../pagination.js'

describe('pagination window', () => {
  it('handles invalid totals and clamps fractional or out-of-range pages', () => {
    for (const total of [0, -1, NaN, Infinity]) expect(pageCount(total)).toBe(1)
    expect(clampPage(9, 4)).toBe(4)
    expect(clampPage(-1, 4)).toBe(1)
    expect(clampPage(NaN, 4)).toBe(1)
    expect(clampPage(2.8, 4)).toBe(2)
  })
  it('fills small gaps and collapses long ones on both sides', () => {
    expect(paginationItems(1, 1)).toEqual([1])
    expect(paginationItems(5, 3)).toEqual([1, 2, 3, 4, 5])
    expect(paginationItems(20, 10)).toEqual([1, 'start-ellipsis', 9, 10, 11, 'end-ellipsis', 20])
  })
  it('keeps a bounded window for very large collections', () => {
    expect(paginationItems(1_000_000, 500_000)).toHaveLength(7)
    expect(paginationItems(20, 20)).toEqual([1, 'start-ellipsis', 18, 19, 20])
  })
  it('supports zero boundaries and siblings', () => {
    expect(paginationItems(10, 5, 0, 0)).toEqual([5])
  })
  it('always returns unique ordered pages including the current page', () => {
    for (let total = 1; total <= 35; total++) {
      for (let page = 1; page <= total; page++) {
        const items = paginationItems(total, page)
        const numbers = items.filter((n): n is number => typeof n === 'number')
        expect(numbers).toContain(page)
        expect(numbers).toEqual([...new Set(numbers)].sort((a, b) => a - b))
        expect(numbers.every(n => n >= 1 && n <= total)).toBe(true)
      }
    }
  })
})
