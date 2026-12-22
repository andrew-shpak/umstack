// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const readCss = (name: string) => readFileSync(new URL(`../css/${name}.css`, import.meta.url), 'utf8')

/** Read nested CSS without relying on jsdom's incomplete layout/media support. */
function block(source: string, selector: string): string {
  const index = source.indexOf(selector)
  if (index < 0) throw new Error(`Missing CSS contract: ${selector}`)
  const start = source.indexOf('{', index)
  let depth = 1
  for (let end = start + 1; end < source.length; end++) {
    if (source[end] === '{') depth++
    if (source[end] === '}' && --depth === 0) return source.slice(start + 1, end)
  }
  throw new Error(`Unclosed CSS contract: ${selector}`)
}

const coarse = (name: string) => {
  const css = block(readCss(name), '@layer components')
  return [...css.matchAll(/@media \(pointer: coarse\)/g)]
    .map(match => block(css.slice(match.index), '@media (pointer: coarse)')).join('\n')
}

describe('mobile form and picker CSS contracts', () => {
  it.each(['button', 'toggle-button', 'input', 'textarea', 'number-input', 'search-input', 'input-otp', 'select', 'autocomplete', 'calendar', 'date-input', 'date-picker', 'checkbox', 'radio', 'switch', 'slider', 'upload'])(
    '%s keeps its touch rules in the component layer', name => {
      expect(coarse(name)).toContain('2.75rem')
    },
  )

  it('targets the actual autocomplete input wrapper and keeps button rules out of keyframes', () => {
    expect(coarse('autocomplete')).toContain('.autocomplete-input-wrapper')
    expect(readCss('autocomplete')).not.toContain('.autocomplete-field-wrapper')
    expect(block(readCss('button'), '@keyframes btn-spinner-spin')).not.toContain('.btn')
  })

  it.each(['input', 'textarea', 'number-input', 'select', 'autocomplete', 'date-picker'])(
    '%s fields can shrink in a flex row and move outside labels above narrow fields', name => {
      const css = readCss(name)
      const prefix = name === 'date-picker' ? 'date-picker' : name
      expect(css).toMatch(/min-inline-size: 0;\s*max-inline-size: 100%;\s*box-sizing: border-box;/)
      const mobile = block(css, '@media (max-width: 639px)')
      const labels = block(mobile, `.${prefix}-wrapper[data-label-placement="outside-left"]`)
      expect(labels).toContain('flex-direction: column;')
      expect(labels).toContain('align-items: stretch;')
    },
  )

  it.each([
    ['input', '.input'], ['textarea', '.textarea'], ['number-input', '.number-input'],
    ['input-otp', '.input-otp-cell'], ['autocomplete', '.autocomplete-input'],
    ['date-input', '.date-input-segment'], ['select', '.select-native'],
  ])('%s uses readable touch input text without disabling page zoom', (name, selector) => {
    expect(block(coarse(name), selector)).toContain('font-size: max(1rem, 16px);')
    expect(readCss(name)).not.toMatch(/touch-action:\s*none/)
  })

  it.each(['select', 'autocomplete', 'date-picker'])('%s popup stays bounded and can flip inline', name => {
    const selector = name === 'date-picker' ? '.date-picker-popover {\n    box-sizing' : `.${name}-listbox {\n    box-sizing`
    const css = block(readCss(name), selector)
    expect(css).toContain('max-inline-size: calc(100dvw - 1rem);')
    expect(css).toContain('overscroll-behavior: contain;')
    expect(css).toContain('flip-inline, flip-block flip-inline;')
    expect(css).toMatch(/max-block-size: (?:min\(16rem, 50dvb\)|calc\(100dvb - 1rem\));/)
  })

  it('does not enlarge virtualized autocomplete rows beyond the controller item height', () => {
    const css = readCss('autocomplete')
    expect(coarse('autocomplete')).toContain('.autocomplete-listbox:not([data-virtualized]) .autocomplete-item')
    expect(css).toContain('height: var(--autocomplete-item-height);')
    expect(coarse('autocomplete')).not.toContain('.autocomplete-listbox[data-virtualized]')
  })

  it('constrains calendars and keeps long date-time segment sequences scrollable', () => {
    expect(block(readCss('calendar'), '.calendar {')).toContain('max-inline-size: 100%;')
    expect(block(readCss('calendar'), '.calendar-grid {')).toContain('max-inline-size: 100%;')
    const dateInput = readCss('date-input')
    expect(dateInput).toContain('.date-input-segments { overflow-x: auto; overscroll-behavior-inline: contain; }')
    expect(dateInput).toContain('.date-input-segment { flex-shrink: 0; }')
  })

  it('gives tiny steppers and clear actions independent touch targets', () => {
    expect(block(coarse('number-input'), '.number-input-stepper-wrapper')).toContain('flex-direction: row;')
    for (const [name, selector] of [
      ['number-input', '.number-input-stepper {'], ['input', '.input-clear-btn'],
      ['search-input', '.search-input-clear'], ['upload', '.upload-file-remove'],
    ] as const) {
      const rule = block(coarse(name), selector)
      expect(rule).toContain('min-inline-size: 2.75rem;')
      expect(rule).toContain('min-block-size: 2.75rem;')
    }
  })

  it('enlarges the slider hit area while preserving vertical page panning and a thin track', () => {
    const css = readCss('slider')
    expect(css).toContain('.slider-input { touch-action: pan-y; }')
    const touchInput = block(coarse('slider'), '.slider-input {')
    expect(touchInput).toContain('min-block-size: 2.75rem;')
    expect(touchInput).toContain('background-size: 100% var(--slider-track-height);')
    expect(touchInput).toContain('background-position: center;')
  })

  it('wraps horizontal radio choices and stacks inline forms on narrow screens', () => {
    expect(readCss('radio')).toContain('.radio-group[data-orientation="horizontal"] { flex-wrap: wrap; }')
    const mobile = block(readCss('form'), '@media (max-width: 639px)')
    expect(block(mobile, '.form[data-inline="true"]')).toContain('flex-direction: column; align-items: stretch;')
  })
})
