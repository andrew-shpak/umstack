// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('../css/accordion.css', import.meta.url), 'utf8')

/** Inspect the progressive-enhancement contract; no browser layout is simulated. */
function block(source: string, selector: string): string {
  const index = source.indexOf(selector)
  if (index < 0) throw new Error(`Missing CSS selector: ${selector}`)
  const start = source.indexOf('{', index)
  let depth = 1
  for (let end = start + 1; end < source.length; end++) {
    if (source[end] === '{') depth++
    if (source[end] === '}' && --depth === 0) return source.slice(start + 1, end)
  }
  throw new Error(`Unclosed CSS selector: ${selector}`)
}

describe('native accordion animation contract', () => {
  it('requires all disclosure-animation features and scopes interpolation to the native box', () => {
    const enhanced = block(css, '@supports selector(details::details-content) and (interpolate-size: allow-keywords) and (transition-behavior: allow-discrete)')
    const disclosure = block(enhanced, '.accordion-item::details-content')
    expect(disclosure).toContain('interpolate-size: allow-keywords;')
    expect(disclosure).toContain('block-size: 0;')
    expect(disclosure).toContain('overflow: clip;')
    expect(disclosure).toContain('contain: layout;')
    expect(disclosure).toMatch(/content-visibility[^;]+allow-discrete;/)
    expect(block(enhanced, '.accordion-item[open]::details-content')).toContain('block-size: auto;')
    expect(css.match(/interpolate-size:\s*allow-keywords;/g)).toHaveLength(1)
  })

  it('leaves native visibility and content sizing intact when enhancement is unsupported', () => {
    const content = block(css, '\n\t.accordion-content {')
    expect(content).toContain('padding: 0.5rem 0.75rem;')
    expect(content).not.toMatch(/(?:height|block-size|display|transition)\s*:/)
    expect(css).not.toContain('.accordion-item:not([open]) > .accordion-content')
  })

  it('disables disclosure and indicator motion for explicit opt-outs and reduced motion', () => {
    const enhanced = block(css, '@supports selector(details::details-content)')
    const optOut = block(enhanced, '.accordion-item[data-disable-animation]:not([data-disable-animation="false"])::details-content')
    expect(enhanced).toContain('.accordion[data-disable-animation]:not([data-disable-animation="false"]) .accordion-item::details-content')
    expect(optOut).toContain('transition: none;')
    expect(block(enhanced, '@media (prefers-reduced-motion: reduce)')).toContain('transition: none;')
    const indicator = block(css, '.accordion-trigger-icon {')
    expect(indicator).toContain('.accordion-item[data-disable-animation]:not([data-disable-animation="false"]) &')
    expect(indicator).toContain('.accordion[data-disable-animation]:not([data-disable-animation="false"]) &')
    expect(block(indicator, '@media (prefers-reduced-motion: reduce)')).toContain('transition: none;')
  })
})
