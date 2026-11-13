// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('../css/table.css', import.meta.url), 'utf8')
const rule = (selector: string) => {
  const start = css.indexOf(`${selector} {`)
  expect(start, `Missing table selector ${selector}`).toBeGreaterThanOrEqual(0)
  return css.slice(start, css.indexOf('}', start))
}

describe('mobile table containment contracts', () => {
  it('lets the grid and custom-element host shrink around a wide table', () => {
    for (const selector of [':where(um-table)', '.table-root', '.table-wrapper']) {
      expect(rule(selector)).toContain('min-inline-size: 0;')
      expect(rule(selector)).toContain('max-inline-size: 100%;')
    }
    expect(rule('.table-root')).toContain('grid-template-columns: minmax(0, 1fr);')
    expect(rule('.table-wrapper')).toContain('overflow: auto;')
    expect(rule('.table')).toContain('border-collapse: separate;')
  })

  it('wraps long values and footer actions without changing table semantics', () => {
    expect(rule('.table-cell')).toContain('overflow-wrap: anywhere;')
    expect(rule('.table-footer')).toContain('flex-wrap: wrap;')
    expect(rule('.table[data-layout="fixed"]')).toContain('table-layout: fixed;')
    expect(rule('.table-column-header')).toContain('white-space: nowrap;')
  })
})
