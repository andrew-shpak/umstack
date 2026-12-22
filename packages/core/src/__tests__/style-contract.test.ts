// @vitest-environment node
/// <reference types="vite" />
import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const cssDirectory = new URL('../css/', import.meta.url)
const readCss = (name: string) => readFileSync(new URL(name, cssDirectory), 'utf8')
const theme = readCss('theme.css')
const animations = readCss('animations.css')
const componentFiles = readdirSync(cssDirectory)
  .filter(name => name.endsWith('.css') && !['theme.css', 'animations.css', 'preflight.css', 'index.css'].includes(name))

/** Extract a balanced block, including nested CSS, without requiring a browser. */
function block(source: string, selector: string): string {
  const selectorIndex = source.indexOf(selector)
  if (selectorIndex === -1) throw new Error(`Missing CSS contract: ${selector}`)
  const start = source.indexOf('{', selectorIndex)
  let depth = 1
  for (let end = start + 1; end < source.length; end++) {
    if (source[end] === '{') depth++
    if (source[end] === '}' && --depth === 0) return source.slice(start + 1, end)
  }
  throw new Error(`Unclosed CSS contract: ${selector}`)
}

function tokens(source: string): Map<string, string> {
  return new Map([...source.matchAll(/(--um-[\w-]+)\s*:\s*([^;]+);/g)]
    .map(match => [match[1]!, match[2]!.trim()]))
}

const light = tokens(block(theme, ':where(:root, [data-theme="light"], .light)'))
const dark = tokens(block(theme, ':where([data-theme="dark"], .dark)'))

describe('UMSystem presentation contracts', () => {
  it('supplies every component token without relying on the playground theme', () => {
    const defined = new Set([...tokens(theme).keys(), ...tokens(animations).keys()])
    const missing: string[] = []
    for (const filename of componentFiles) {
      for (const reference of readCss(filename).matchAll(/var\((--um-[\w-]+)/g)) {
        if (!defined.has(reference[1]!)) missing.push(`${filename}: ${reference[1]}`)
      }
    }
    expect([...new Set(missing)]).toEqual([])
  })

  it('defines the same complete palette in light and dark theme boundaries', () => {
    expect([...light.keys()].sort()).toEqual([...dark.keys()].sort())
    for (const mode of [light, dark]) {
      for (const color of ['default', 'primary', 'secondary', 'success', 'warning', 'danger']) {
        expect(mode.has(`--um-${color}`)).toBe(true)
        expect(mode.has(`--um-${color}-foreground`)).toBe(true)
        for (const shade of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]) {
          expect(mode.get(`--um-${color}-${shade}`)).toMatch(/^hsl\(.+\)$/)
        }
      }
      for (const surface of ['background', 'foreground', 'content1', 'content2', 'content3', 'content4']) {
        expect(mode.get(`--um-${surface}`)).toMatch(/^hsl\(.+\)$/)
      }
    }
  })

  it('retains captured UMSystem surface, contrast, size, and opacity values', () => {
    // Independent source values captured from UMSystem, not generated from our CSS.
    expect(Object.fromEntries(['--um-background', '--um-content1', '--um-default', '--um-primary', '--um-success-foreground', '--um-divider', '--um-opacity-hover']
      .map(name => [name, light.get(name)]))).toEqual({
      '--um-background': 'hsl(0 0% 100%)',
      '--um-content1': 'hsl(0 0% 100%)',
      '--um-default': 'hsl(240 4.88% 83.92%)',
      '--um-primary': 'hsl(212.01999999999998 100% 46.67%)',
      '--um-success-foreground': 'hsl(0 0% 0%)',
      '--um-divider': 'hsl(0 0% 6.67% / 0.15)',
      '--um-opacity-hover': '.8',
    })
    expect(Object.fromEntries(['--um-background', '--um-content1', '--um-default', '--um-primary-50', '--um-default-foreground', '--um-divider', '--um-opacity-hover']
      .map(name => [name, dark.get(name)]))).toEqual({
      '--um-background': 'hsl(0 0% 0%)',
      '--um-content1': 'hsl(240 5.88% 10%)',
      '--um-default': 'hsl(240 5.26% 26.08%)',
      '--um-primary-50': 'hsl(211.84000000000003 100% 9.61%)',
      '--um-default-foreground': 'hsl(0 0% 100%)',
      '--um-divider': 'hsl(0 0% 100% / 0.15)',
      '--um-opacity-hover': '.9',
    })
    for (const mode of [light, dark]) {
      expect(['--um-radius-small', '--um-radius-medium', '--um-radius-large'].map(name => mode.get(name)))
        .toEqual(['8px', '12px', '14px'])
      expect(['--um-font-size-tiny', '--um-font-size-small', '--um-font-size-medium', '--um-font-size-large'].map(name => mode.get(name)))
        .toEqual(['0.75rem', '0.875rem', '1rem', '1.125rem'])
      expect(mode.get('--um-opacity-disabled')).toBe('.5')
      expect(mode.get('--um-transition-duration')).toBe('250ms')
      expect(mode.get('--um-transition-easing-soft-spring')).toBe('cubic-bezier(0.155, 1.105, 0.295, 1.12)')
    }
    expect(light.get('--um-shadow-medium')).toContain('rgb(0 0 0 / 0.08)')
    expect(dark.get('--um-shadow-medium')).toContain('inset 0px 0px 1px 0px rgb(255 255 255 / 0.15)')
    expect(block(theme, ':where(:root, [data-theme="light"], .light)')).toContain('color-scheme: light;')
    expect(block(theme, ':where([data-theme="dark"], .dark)')).toContain('color-scheme: dark;')
  })

  it('resolves shared animation references to namespaced keyframes', () => {
    const definitions = tokens(animations)
    const keyframes = new Set([...animations.matchAll(/@keyframes\s+([\w-]+)/g)].map(match => match[1]))
    const references = new Set(componentFiles.flatMap(filename =>
      [...readCss(filename).matchAll(/var\((--um-animation-[\w-]+)/g)].map(match => match[1]!)))
    expect(references.size).toBeGreaterThan(0)
    for (const name of references) expect(definitions.has(name), name).toBe(true)
    for (const [name, value] of definitions) {
      expect(name).toMatch(/^--um-animation-/)
      const keyframe = value.split(/\s/)[0]
      expect(keyframe).toMatch(/^um-/)
      expect(keyframes.has(keyframe), `${name}: ${keyframe}`).toBe(true)
    }
  })

  it('retains original UMSystem appearance and loading schedules', () => {
    const definitions = tokens(animations)
    expect(definitions.get('--um-animation-shimmer')).toBe('um-shimmer 2s infinite')
    expect(definitions.get('--um-animation-spinner-linear')).toBe('um-spinner-spin 0.8s linear infinite')
    expect(definitions.get('--um-animation-spinner-ease')).toBe('um-spinner-spin 0.8s ease infinite')
    expect(definitions.get('--um-animation-appearance-in')).toBe('um-appearance-in 250ms ease-out normal both')
    expect(definitions.get('--um-animation-appearance-out')).toBe('um-appearance-out 60ms ease-in normal both')
    expect(definitions.get('--um-animation-indeterminate-bar'))
      .toBe('um-indeterminate-bar 1.5s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite normal none running')
    expect(block(animations, '@keyframes um-shimmer')).toContain('transform: translateX(200%);')
    expect(block(animations, '@keyframes um-appearance-in')).toContain('transform: translateZ(0) scale(1.05);')
    expect(block(animations, '@keyframes um-appearance-out')).toContain('transform: scale(0.85);')
    expect(block(animations, '@keyframes um-indeterminate-bar')).toContain('transform: translateX(-50%) scaleX(0.2);')
    expect(block(animations, '@keyframes um-indeterminate-bar')).toContain('transform: translateX(100%) scaleX(1);')
  })

  it('preserves the sampled popover spring and transform-based countdown', () => {
    const enter = block(animations, '@keyframes um-popover-enter')
    expect(enter.match(/\d[\d.]*%\s*\{/g)).toHaveLength(31)
    expect(block(enter, '0%')).toContain('transform: scale(0.8);')
    expect(block(enter, '50%')).toContain('opacity: 0.944477;')
    expect(block(enter, '100%')).toContain('transform: scale(1);')
    expect(block(animations, '.um-popover-motion[data-entering]')).toContain('animation: um-popover-enter 300ms linear;')
    expect(block(animations, '.um-popover-motion[data-exiting]')).toContain('pointer-events: none;')
    expect(block(animations, '@keyframes um-toast-progress')).toContain('transform: scaleX(0);')
    expect(block(animations, '.um-toast-progress')).toContain('transform-origin: left;')
  })

  it('honors animation opt-outs for loading descendants, pseudos, and backdrops', () => {
    const disabled = block(animations, '[data-disable-animation]:not([data-disable-animation="false"])')
    for (const selector of ['& *', '&::before', '&::after', '&::backdrop', '& *::before', '& *::after']) {
      expect(disabled).toContain(selector)
    }
    expect(disabled).toContain('animation: none !important;')
    expect(disabled).toContain('transition: none !important;')
  })

  it('suppresses all component motion without requiring the optional preflight reset', () => {
    const scope = animations.slice(animations.indexOf('@layer components'))
    const reduced = block(scope, '@media (prefers-reduced-motion: reduce)')
    for (const root of ['skeleton', 'img-frame', 'progress', 'spinner', 'toast', 'modal', 'drawer', 'alert-dialog', 'popover', 'dropdown', 'date-picker-popover', 'autocomplete-wrapper', 'select-wrapper', 'tabs', 'accordion', 'copy-button', 'empty-state', 'search-input-wrapper', 'stat', 'stepper', 'nav-link']) {
      expect(reduced).toContain(`.${root},`)
    }
    expect(reduced).toContain('&::backdrop')
    expect(reduced).toContain('& *::after')
    expect(reduced).toContain('animation: none !important;')
    expect(reduced).toContain('transition: none !important;')
    expect(reduced).toContain('scroll-behavior: auto !important;')
    expect(reduced).not.toContain(':root')
    expect(reduced).not.toContain('body')
  })
})
