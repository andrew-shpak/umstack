// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = (name: string) => readFileSync(new URL(`../css/${name}.css`, import.meta.url), 'utf8')
const compact = (value: string) => value.replace(/\s+/g, ' ').trim()

/** Inspect a rule including nested declarations; these are source, not layout, contracts. */
function block(source: string, selector: string): string {
  const start = source.indexOf(selector)
  if (start < 0) throw new Error(`Missing rule: ${selector}`)
  const opening = source.indexOf('{', start)
  let depth = 1
  for (let index = opening + 1; index < source.length; index++) {
    if (source[index] === '{') depth++
    if (source[index] === '}' && --depth === 0) return compact(source.slice(opening + 1, index))
  }
  throw new Error(`Unclosed rule: ${selector}`)
}

const mobile = (source: string) => block(source, '@media (max-width: 639px), (max-height: 479px)')

describe('mobile overlay presentation contracts', () => {
  it('keeps ordinary dialogs scrollable in narrow or short viewports while retaining inside scrolling', () => {
    const rules = mobile(css('modal'))
    const surface = block(rules, '.modal:not([data-size="full"])')
    expect(surface).toContain('width: calc(100% - 2rem);')
    expect(surface).toContain('max-height: calc(100dvh - 2rem);')
    expect(surface).toContain('overflow-y: auto;')
    expect(block(rules, '.modal[data-scroll-behavior="inside"]')).toContain('overflow: hidden;')
    expect(block(rules, '.modal:not([data-scroll-behavior="inside"]):not([data-size="full"]) .modal-body'))
      .toContain('flex-shrink: 0;')
    expect(block(rules, '.modal[data-size="full"] .modal-body')).toContain('overflow-y: auto;')
    expect(css('modal')).toContain('.modal[data-placement="auto"]:not([data-size="full"])')
  })

  it('keeps explicit confirmation actions in the scrollable alert dialog', () => {
    const rules = mobile(css('alert-dialog'))
    expect(block(rules, '.alert-dialog {')).toContain('max-height: calc(100dvh - 2rem);')
    expect(block(rules, '.alert-dialog {')).toContain('overflow-y: auto;')
    for (const name of ['modal', 'alert-dialog', 'drawer']) {
      expect(block(css(name), `.${name}-footer {`)).toContain('flex-wrap: wrap;')
      expect(block(css(name), `.${name}-footer {`)).toContain('flex: 0 0 auto;')
    }
  })

  it('bounds anchored content and allows long menu labels and tooltip text to wrap', () => {
    for (const name of ['popover', 'dropdown']) {
      const surface = block(css(name), `.${name} {`)
      expect(surface).toContain('max-inline-size: calc(100dvi - 2rem);')
      expect(surface).toContain('position-try-fallbacks: flip-block, flip-inline;')
      expect(surface).toContain('overflow-wrap: anywhere;')
    }
    expect(block(css('dropdown'), '.dropdown {')).toContain('overflow: auto;')
    expect(mobile(css('popover'))).toContain('overflow: auto;')
    expect(block(css('tooltip'), '.tooltip {')).toContain('overflow-wrap: anywhere;')
  })

  it('accounts for notches and gives drawers a shrinkable, independently scrolling body', () => {
    const drawer = css('drawer')
    expect(block(drawer, '.drawer {')).toContain('box-sizing: border-box;')
    expect(block(drawer, '.drawer-body {')).toContain('min-inline-size: 0;')
    expect(block(drawer, '.drawer-body {')).toContain('overflow-y: auto;')
    expect(mobile(drawer)).toContain('env(safe-area-inset-top)')
    expect(mobile(drawer)).toContain('env(safe-area-inset-bottom)')
  })

  it('constrains toast stacks and prevents long notification text forcing horizontal overflow', () => {
    const toast = css('toast')
    expect(block(toast, '.toast-region {')).toContain('max-width: min(24rem, 100dvi);')
    expect(block(toast, '.toast-region {')).toContain('env(safe-area-inset-bottom)')
    expect(block(toast, '.toast-body {')).toContain('min-inline-size: 0;')
    expect(mobile(toast)).toContain('overflow-y: auto;')
  })

  it('provides 44px touch targets without changing fine-pointer control sizes', () => {
    for (const [name, selector] of [
      ['modal', '.modal-close-btn'], ['drawer', '.drawer-close'],
      ['toast', '.toast-close'], ['dropdown', '.dropdown-item'],
    ] as const) {
      const rules = block(css(name), '@media (pointer: coarse)')
      expect(block(rules, selector)).toContain('min-block-size: 2.75rem;')
    }
  })
})
