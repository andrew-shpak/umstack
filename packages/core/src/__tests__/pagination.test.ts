import { describe, expect, it } from 'vitest'
import { clampPage, pageCount, paginationItems, paginationControls, paginationKeyTarget, paginationTarget } from '../pagination.js'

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

describe('pagination controls', () => {
  it('wraps navigation but clamps ellipsis jumps to the nearest boundary', () => {
    expect(paginationTarget(0, 5, true)).toBe(5)
    expect(paginationTarget(6, 5, true)).toBe(1)
    expect(paginationTarget(-10, 5, true)).toBe(5)
    const controls = paginationControls({ total: 100, page: 50, dotsJump: 200, loop: true })
    expect(controls.find(item => item.value === 'start-ellipsis')?.page).toBe(1)
    expect(controls.find(item => item.value === 'end-ellipsis')?.page).toBe(100)
  })
  it('normalizes invalid jumps and pages while preserving current/disabled semantics', () => {
    for (const jump of [undefined, NaN, Infinity]) {
      expect(paginationControls({ total: 100, page: 50, dotsJump: jump }).find(item => item.value === 'end-ellipsis')?.page).toBe(55)
    }
    expect(paginationControls({ total: 100, page: 50, dotsJump: -2 }).find(item => item.value === 'end-ellipsis')?.page).toBe(51)
    expect(paginationTarget(Infinity, 100, true)).toBe(1)
    const controls = paginationControls({ total: NaN, page: Infinity, showControls: true })
    expect(controls.map(({ value, page, disabled, selected }) => ({ value, page, disabled, selected }))).toEqual([
      { value: 'previous', page: 1, disabled: true, selected: false },
      { value: 1, page: 1, disabled: false, selected: true },
      { value: 'next', page: 1, disabled: true, selected: false },
    ])
  })
  it('localizes compact controls with their actual destination', () => {
    const controls = paginationControls({ total: 5, page: 1, compact: true, loop: true,
      getItemAriaLabel: (value, page) => `${value}: ${page}` })
    expect(controls.map(item => item.label)).toEqual(['previous: 5', 'next: 2'])
    expect(controls.every(item => !item.disabled && !item.selected)).toBe(true)
  })
  it('maps directional keys without wrapping Home/End or claiming other keys', () => {
    expect(paginationKeyTarget('ArrowRight', 5, 20, true)).toBe(4)
    expect(paginationKeyTarget('ArrowLeft', 5, 20, true)).toBe(6)
    expect(paginationKeyTarget('Home', 5, 20, true)).toBe(1)
    expect(paginationKeyTarget('End', 5, 20, true)).toBe(20)
    expect(paginationKeyTarget('ArrowDown', 5, 20)).toBeUndefined()
  })
})
