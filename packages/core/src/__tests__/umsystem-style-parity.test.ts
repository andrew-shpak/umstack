// @vitest-environment node
/// <reference types="vite" />
/**
 * Source contracts between the shared core CSS and the UMSystem UI recipes.
 *
 * Expected values were captured on 2026-11-07 from umsystem-ui revision
 * `b508993b070a95dc84d8d70737bd1b538741362e` (read-only reference):
 *
 * - app/src/components/ui/styles/utils/variants.ts (button color recipes)
 * - app/src/components/ui/styles/components/button.ts
 * - app/styles/ui-utilities.css (`transition-transform-colors-opacity`)
 * - app/src/components/ui/styles/components/input.ts and
 *   utils/field-compound-variants.ts (field label, placeholder, helper text)
 * - app/src/components/ui/styles/utils/choice-group-variants.ts,
 *   components/checkbox.ts and components/radio.ts
 * - app/src/components/ui/styles/components/tabs.ts
 * - app/src/components/ui/styles/components/card.ts
 *
 * The values are copied here rather than read from that checkout so CI does
 * not depend on it. These tests parse CSS source; they do not prove rendered
 * pixels. Browser assertions for computed styles belong to the e2e suite.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const cssDirectory = new URL('../css/', import.meta.url)
const readCss = (name: string) => readFileSync(new URL(name, cssDirectory), 'utf8')
const theme = readCss('theme.css')
const animations = readCss('animations.css')
const componentFiles = readdirSync(cssDirectory)
  .filter(name => name.endsWith('.css') && !['theme.css', 'animations.css', 'index.css'].includes(name))

/** Return the body of the first balanced block whose selector line starts with `selector`. */
function block(source: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp(`(?:^|\\n)[\\t ]*${escaped}`).exec(source)
  if (!match) throw new Error(`Missing CSS contract: ${selector}`)
  const selectorIndex = match.index
  const start = source.indexOf('{', selectorIndex)
  let depth = 1
  for (let end = start + 1; end < source.length; end++) {
    if (source[end] === '{') depth++
    if (source[end] === '}' && --depth === 0) return source.slice(start + 1, end)
  }
  throw new Error(`Unclosed CSS contract: ${selector}`)
}

/** Declarations that belong to a block itself, excluding nested rule bodies. */
function ownDeclarations(body: string): Map<string, string> {
  let flat = ''
  let depth = 0
  for (const character of body) {
    if (character === '{') depth++
    else if (character === '}') depth--
    else if (depth === 0) flat += character
  }
  // Drop selectors of nested rules (text after the last `;` before a removed body).
  return new Map(flat.split(';')
    .map(part => part.replace(/\/\*[\s\S]*?\*\//g, '').trim())
    .map(part => part.slice(Math.max(part.lastIndexOf('\n'), -1) + 1).trim())
    .filter(part => /^[-a-z]+\s*:/.test(part))
    .map(part => [part.slice(0, part.indexOf(':')).trim(), part.slice(part.indexOf(':') + 1).trim()]))
}

const declaration = (body: string, property: string) => ownDeclarations(body).get(property)

const button = readCss('button.css')
const variantBlock = (variant: string) => block(button, `&[data-variant="${variant}"] {`)

describe('UMSystem style parity: self-contained custom properties', () => {
  // Every adapter writes these on the element's inline style from component props
  // (tooltip offset, toast lifetime, measured virtual row height).
  const adapterInlineProperties = new Set(['--tooltip-offset', '--toast-duration', '--autocomplete-item-height'])

  it('resolves every fallback-free custom property inside core CSS', () => {
    const shared = new Set([...`${theme}\n${animations}`.matchAll(/(--[\w-]+)\s*:/g)].map(match => match[1]))
    for (const property of adapterInlineProperties) shared.add(property)
    const missing: string[] = []
    for (const filename of componentFiles) {
      const source = readCss(filename)
      const local = new Set([...source.matchAll(/(--[\w-]+)\s*:/g)].map(match => match[1]))
      for (const reference of source.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) {
        if (!shared.has(reference[1]) && !local.has(reference[1])) missing.push(`${filename}: ${reference[1]}`)
      }
    }
    expect([...new Set(missing)]).toEqual([])
  })
})

describe('UMSystem style parity: button recipe source', () => {
  // utils/variants.ts: bordered, light, ghost and faded share these text tones.
  const outlineTones = {
    primary: '--um-primary-700',
    secondary: '--um-secondary-700',
    success: '--um-success-800',
    warning: '--um-warning-800',
    danger: '--um-danger-700',
  }

  it('uses the contrast-hardened text tones for bordered, light, ghost and faded buttons', () => {
    const actual: Record<string, Record<string, string | undefined>> = {}
    for (const variant of ['bordered', 'light', 'ghost', 'faded']) {
      actual[variant] = Object.fromEntries(Object.keys(outlineTones).map(color =>
        [color, declaration(block(variantBlock(variant), `&[data-color="${color}"]`), 'color')]))
    }
    const expected = Object.fromEntries(Object.entries(outlineTones).map(([color, token]) => [color, `var(${token})`]))
    expect(actual).toEqual({ bordered: expected, light: expected, ghost: expected, faded: expected })
    expect(declaration(block(variantBlock('bordered'), '&[data-color="default"]'), 'color')).toBe('var(--um-foreground)')
    for (const variant of ['light', 'ghost', 'faded']) {
      expect(declaration(block(variantBlock(variant), '&[data-color="default"]'), 'color'), variant)
        .toBe('var(--um-default-foreground)')
    }
  })

  it('uses the contrast-hardened text tones for flat buttons', () => {
    const flat = variantBlock('flat')
    expect(Object.fromEntries(['default', 'primary', 'secondary', 'success', 'warning', 'danger']
      .map(color => [color, declaration(block(flat, `&[data-color="${color}"]`), 'color')]))).toEqual({
      default: 'var(--um-default-700)',
      primary: 'var(--um-primary-800)',
      secondary: 'var(--um-secondary-800)',
      success: 'var(--um-success-800)',
      warning: 'var(--um-warning-800)',
      danger: 'var(--um-danger-700)',
    })
  })

  it('renders solid, shadow and hovered ghost danger on danger-600/300 with white text', () => {
    const light = new Map([...block(theme, ':where(:root, [data-theme="light"], .light)').matchAll(/(--um-[\w-]+)\s*:\s*([^;]+);/g)].map(m => [m[1], m[2]!.trim()]))
    const dark = new Map([...block(theme, ':where([data-theme="dark"], .dark)').matchAll(/(--um-[\w-]+)\s*:\s*([^;]+);/g)].map(m => [m[1], m[2]!.trim()]))
    expect(light.get('--um-danger-solid')).toBe('var(--um-danger-600)')
    expect(dark.get('--um-danger-solid')).toBe('var(--um-danger-300)')
    expect(light.get('--um-danger-solid-foreground')).toBe('hsl(0 0% 100%)')
    expect(dark.get('--um-danger-solid-foreground')).toBe('hsl(0 0% 100%)')
    for (const variant of ['solid', 'shadow']) {
      const danger = block(variantBlock(variant), '&[data-color="danger"]')
      expect(declaration(danger, 'background-color'), variant).toBe('var(--um-danger-solid)')
      expect(declaration(danger, 'color'), variant).toBe('var(--um-danger-solid-foreground)')
    }
    const ghostHover = block(variantBlock('ghost'), '&:is(:hover, [data-hover="true"])')
    expect(declaration(block(ghostHover, '&[data-color="danger"]'), 'background-color')).toBe('var(--um-danger-solid)')
    expect(declaration(block(ghostHover, '&[data-color="danger"]'), 'color')).toBe('var(--um-danger-solid-foreground)')
  })

  it('keeps enabled buttons opaque on hover and transitions only transform, scale and opacity', () => {
    expect(button).not.toContain('--um-opacity-hover')
    const base = block(button, '.btn {')
    expect(declaration(base, 'transition-property')).toBe('transform, scale, opacity')
    expect(declaration(block(readCss('toggle-button.css'), '.toggle-btn'), 'transition-property'))
      .toBe('transform, scale, opacity')
  })

  it('lets labels wrap inside minimum-height size boxes', () => {
    const base = block(button, '.btn {')
    expect(declaration(base, 'white-space')).toBe('normal')
    expect(declaration(base, 'overflow-wrap')).toBe('break-word')
    expect(declaration(base, 'text-align')).toBe('center')
    expect(declaration(base, 'min-width')).toBeUndefined()
    const sizes = Object.fromEntries(['sm', 'md', 'lg'].map(size => {
      const body = block(base, `&[data-size="${size}"]`)
      return [size, [declaration(body, 'min-height'), declaration(body, 'height'), declaration(body, 'padding-block'), declaration(body, 'min-width')]]
    }))
    expect(sizes).toEqual({
      sm: ['2rem', undefined, '0.25rem', '4rem'],
      md: ['2.5rem', undefined, '0.5rem', '5rem'],
      lg: ['3rem', undefined, '0.75rem', '6rem'],
    })
    const iconOnly = block(base, '&[data-icon-only]')
    expect(['sm', 'md', 'lg'].map(size => declaration(block(iconOnly, `&[data-size="${size}"]`), 'height')))
      .toEqual(['2rem', '2.5rem', '3rem'])
  })
})

describe('UMSystem style parity: field family source', () => {
  const fields = ['input', 'select', 'textarea', 'number-input', 'autocomplete', 'date-picker']

  it('uses foreground-600 for every field label, placeholder and description', () => {
    const offenders: string[] = []
    for (const field of fields) {
      const source = readCss(`${field}.css`)
      const label = declaration(block(source, `.${field}-label {`), 'color')
      if (label !== 'var(--um-foreground-600)') offenders.push(`${field} label: ${label}`)
      const inside = declaration(block(source, `.${field}-wrapper[data-label-placement="inside"] .${field}-label {`), 'color')
      if (inside !== 'var(--um-foreground-600)') offenders.push(`${field} inside label: ${inside}`)
      for (const match of source.matchAll(/(?:&::placeholder|&\.select-placeholder)\s*\{([^}]*)\}/g)) {
        const color = declaration(match[1]!, 'color')
        if (color !== 'var(--um-foreground-600)') offenders.push(`${field} placeholder: ${color}`)
      }
      if (source.includes(`.${field}-description {`)) {
        const description = declaration(block(source, `.${field}-description {`), 'color')
        if (description !== 'var(--um-foreground-600)') offenders.push(`${field} description: ${description}`)
      }
    }
    expect(offenders).toEqual([])
  })

  it('uses danger-700 for field errors and invalid labels', () => {
    const offenders: string[] = []
    for (const field of fields) {
      const source = readCss(`${field}.css`)
      if (source.includes(`.${field}-error {`)) {
        const error = declaration(block(source, `.${field}-error {`), 'color')
        if (error !== 'var(--um-danger-700)') offenders.push(`${field} error: ${error}`)
      }
      const invalid = [...source.matchAll(/([^{}]*invalid[^{}]*-label)\s*\{([^}]*)\}/g)]
      if (invalid.length === 0) offenders.push(`${field}: no invalid label rule`)
      for (const match of invalid) {
        const color = declaration(match[2]!, 'color')
        if (color !== 'var(--um-danger-700)') offenders.push(`${field} invalid label: ${color}`)
      }
    }
    expect(offenders).toEqual([])
  })
})

describe('UMSystem style parity: choice controls source', () => {
  it('uses the shared choice-group label, description and error tones', () => {
    const group = readCss('checkbox-group.css')
    expect(declaration(block(group, '.checkbox-group-label {'), 'color')).toBe('var(--um-foreground-500)')
    expect(declaration(block(group, '.checkbox-group-helper {'), 'color')).toBe('var(--um-foreground-600)')
    expect(declaration(block(group, '.checkbox-group[data-invalid] > .checkbox-group-helper'), 'color')).toBe('var(--um-danger-700)')
    expect(declaration(block(readCss('radio.css'), '.radio-description {'), 'color')).toBe('var(--um-foreground-600)')
  })

  it('derives checkbox corner radii from radius-medium per size and radius', () => {
    const checkbox = readCss('checkbox.css')
    const root = block(checkbox, '.checkbox {')
    expect(['&[data-size="sm"]', '&[data-size="md"]', '&[data-size="lg"]']
      .map(selector => declaration(block(root, selector), '--checkbox-radius'))).toEqual([
      'calc(var(--um-radius-medium) * 0.5)',
      'calc(var(--um-radius-medium) * 0.6)',
      'calc(var(--um-radius-medium) * 0.7)',
    ])
    const input = block(checkbox, '.checkbox-input {')
    expect(declaration(input, 'border-radius')).toBe('var(--checkbox-radius)')
    expect(['sm', 'md', 'lg'].map(radius => declaration(block(input, `.checkbox[data-radius="${radius}"] &`), 'border-radius'))).toEqual([
      'calc(var(--um-radius-medium) * 0.5)',
      'calc(var(--um-radius-medium) * 0.6)',
      'calc(var(--um-radius-medium) * 0.7)',
    ])
  })
})

describe('UMSystem style parity: tabs and card source', () => {
  it('uses the tab recipe text tone, padding, hover surface and disabled opacity', () => {
    const tab = block(readCss('tabs.css'), '.tab {')
    expect(declaration(tab, 'color')).toBe('var(--um-default-600)')
    expect(['sm', 'md', 'lg'].map(size => declaration(block(tab, `.tabs[data-size="${size}"] &`), 'padding-inline')))
      .toEqual(['0.75rem', '0.75rem', '0.75rem'])
    expect(declaration(block(tab, '&[data-disabled="true"]'), 'opacity')).toBe('0.3')
    const hover = block(tab, '.tabs:not([data-variant="underlined"]) &:hover:not([data-selected="true"])')
    expect(declaration(hover, 'background-color')).toBe('var(--um-default-100)')
    expect(declaration(hover, 'opacity')).toBeUndefined()
  })

  it('paints the selected tab itself when the list has no moving cursor element', () => {
    // The selected text color is chosen for the cursor background, so without either
    // one a primary tab is white text on the pale list.
    const css = readCss('tabs.css')
    const selected = block(block(css, '.tab {'), '&[data-selected="true"] {')
    expect(declaration(selected, 'background-color')).toBe('var(--tabs-selected-bg)')
    expect(declaration(block(css, '.tabs {'), '--tabs-selected-bg')).toBe('var(--tabs-cursor-bg)')
    for (const rule of ['&[data-variant="underlined"] {', '&:has(> .tab-cursor[data-animated="true"]) {']) {
      expect(declaration(block(css, rule), '--tabs-selected-bg'), rule).toBe('transparent')
    }
  })

  it('takes the selected background from the nearest Tabs, so nested underlined Tabs keep none', () => {
    // `.tabs:not(…) .tab` would also match through the outer Tabs and paint a primary label primary.
    const tab = block(readCss('tabs.css'), '.tab {')
    expect(tab).not.toMatch(/\.tabs:not\(\[data-variant="underlined"\]\)[^{]*\[data-selected="true"\] \{/)
  })

  it('pads card slots with the recipe p-3 spacing without host tokens', () => {
    const card = readCss('card.css')
    expect(card).not.toMatch(/var\(--space-/)
    for (const slot of ['.card-header {', '.card-body {', '.card-footer {']) {
      expect(declaration(block(card, slot), 'padding'), slot).toBe('0.75rem')
    }
  })
})
