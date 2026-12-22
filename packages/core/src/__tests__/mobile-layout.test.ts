// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = (name: string) => readFileSync(new URL(`../css/${name}.css`, import.meta.url), 'utf8')

/** Inspect source contracts: jsdom does not implement responsive layout. */
function block(source: string, selector: string): string {
  const selectorIndex = source.indexOf(selector)
  if (selectorIndex < 0) throw new Error(`Missing CSS selector: ${selector}`)
  const start = source.indexOf('{', selectorIndex)
  let depth = 1
  for (let index = start + 1; index < source.length; index++) {
    if (source[index] === '{') depth++
    if (source[index] === '}' && --depth === 0) return source.slice(start + 1, index)
  }
  throw new Error(`Unclosed CSS selector: ${selector}`)
}

describe('mobile layout contracts', () => {
  it('allows content-bearing flex items to shrink and wrap long labels', () => {
    for (const [name, selector] of [
      ['accordion', '.accordion-title-wrapper'],
      ['alert', '.alert-body'],
      ['listbox', '.listbox-item-content'],
      ['menu', '.menu-item-content'],
      ['user', '.user-body'],
    ] as const) {
      const content = block(css(name), selector)
      expect(content, `${name} minimum size`).toContain('min-inline-size: 0;')
      expect(content, `${name} long content`).toContain('overflow-wrap: anywhere;')
    }
  })

  it('bounds tab scrolling without shrinking away individual tab labels', () => {
    const source = css('tabs')
    const list = block(source, '.tabs-list')
    expect(list).toContain('max-inline-size: 100%;')
    expect(list).toContain('overflow-x: auto;')
    expect(block(source, '\n\t.tab {')).toContain('flex-shrink: 0;')
    expect(source).toContain('.tabs-list > um-tab { flex-shrink: 0; }')
  })

  it('keeps snippet source scrollable independently of its copy button', () => {
    const source = css('snippet')
    expect(block(source, '.snippet {')).toContain('max-inline-size: 100%;')
    const pre = block(source, '.snippet-pre')
    expect(pre).toContain('min-inline-size: 0;')
    expect(pre).toContain('overflow-x: auto;')
    expect(pre).toContain('white-space: nowrap;')
    expect(block(source, '.snippet-copy {')).toContain('flex-shrink: 0;')
  })

  it('keeps oversized chip labels within the chip without shrinking the close button', () => {
    const source = css('chip')
    expect(block(source, '.chip {')).toContain('max-width: 100%;')
    expect(block(source, '.chip {')).not.toContain('min-width: min-content;')
    expect(block(source, '.chip-content')).toContain('text-overflow: ellipsis;')
    expect(block(source, '.chip-close {')).toContain('flex-shrink: 0;')
  })

  it('lets pagination wrap while horizontal step sequences scroll', () => {
    expect(block(css('pagination'), '.pagination {')).toContain('flex-wrap: wrap;')
    expect(block(css('stepper'), '.stepper:not([data-orientation="vertical"]) .stepper-list'))
      .toContain('overflow-x: auto;')
    expect(block(css('stepper'), '.stepper:not([data-orientation="vertical"]) .stepper-item'))
      .toContain('flex: 1 0 4.5rem;')
  })

  it('gives a wrapping navbar a positioned, scrollable menu', () => {
    const source = css('navbar')
    const navbar = block(source, '.navbar {')
    expect(navbar).toContain('position: relative;')
    expect(navbar).toContain('height: auto;')
    expect(block(source, '.navbar-container')).toContain('flex-wrap: wrap;')
    const menu = block(source, '.navbar-menu {')
    expect(menu).toContain('overflow-y: auto;')
    expect(menu).toContain('max-block-size: min(70dvh, 30rem);')
    expect(menu).toContain('env(safe-area-inset-bottom)')
  })

  it('reserves room for the larger dismiss action in either text direction', () => {
    const source = css('alert')
    expect(block(source, '.alert-close {')).toContain('inset-inline-end: 0.5rem;')
    const coarse = block(source, '@media (pointer: coarse)')
    expect(coarse).toContain('padding-inline-end: 3.75rem;')
    expect(coarse).toContain('min-inline-size: 2.75rem;')
    expect(coarse).toContain('min-block-size: 2.75rem;')
  })

  it('enlarges dense actions only for a coarse pointer', () => {
    for (const name of ['accordion', 'breadcrumbs', 'chip', 'link', 'listbox', 'menu', 'nav-link', 'navbar', 'pagination', 'snippet', 'tabs']) {
      expect(block(css(name), '@media (pointer: coarse)'), name).toMatch(/min-(?:block-size|height): 2\.75rem;/)
    }
  })
})
