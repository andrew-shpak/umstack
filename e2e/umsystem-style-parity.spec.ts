import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { ComponentPreview } from './pages/component-preview.js'

/*
 * Computed-style parity between the umstack playground demos and the local
 * UMSystem UI reference (read-only source of truth):
 *   REF = umsystem-ui/app/src/components/ui/styles
 *   TOK = umsystem-ui/app/styles/ui-tokens.css   (light :root lines 12-133, .dark lines 261-384)
 *   UTL = umsystem-ui/app/styles/ui-utilities.css (text-*, border-medium, opacity-disabled)
 *
 * Every expectation below is derived from the reference classes cited next to it,
 * never from the current umstack implementation. Tailwind's default 0.25rem spacing
 * scale applies (no --spacing override in umsystem-ui/app/styles/tailwind.css).
 *
 * Colors are compared by painting both the reference literal and the target's computed
 * value onto a canvas, so hsl/rgb/color-mix serialization differences do not matter.
 */

type Theme = 'light' | 'dark'

/** TOK token literals, as written in the reference (`H S% L%`). */
const TOKENS = {
  light: {
    background: '0 0% 100%',
    foreground: '201.82 24.44% 8.82%',
    content1: '0 0% 100%',
    default: '240 4.88% 83.92%',
    'default-100': '240 4.76% 95.88%',
    'default-200': '240 5.88% 90%',
    'default-foreground': '0 0% 0%',
    primary: '212.02 100% 46.67%',
    'primary-700': '212.24 100% 28.82%',
    'primary-800': '211.84 100% 19.22%',
    'primary-foreground': '0 0% 100%',
    secondary: '270 66.67% 47.06%',
    success: '145.96 79.46% 43.92%',
    warning: '37.03 91.27% 55.1%',
    'danger-solid': '339 86.54% 40.78%', // solid danger = bg-danger-600 (light)
    'danger-700': '339.11 85.99% 30.78%',
    'foreground-600': '240 5.2% 33.92%',
    focus: '212.02 100% 46.67%',
  },
  dark: {
    background: '0 0% 0%',
    foreground: '210 5.56% 92.94%',
    content1: '240 5.88% 10%',
    default: '240 5.26% 26.08%',
    'default-100': '240 3.7% 15.88%',
    'default-200': '240 5.26% 26.08%',
    'default-foreground': '0 0% 100%',
    primary: '212.02 100% 46.67%',
    'primary-700': '211.84 92.45% 79.22%',
    'primary-800': '211.84 92.45% 89.61%',
    'primary-foreground': '0 0% 100%',
    secondary: '270 59.26% 57.65%',
    success: '145.96 79.46% 43.92%',
    warning: '37.03 91.27% 55.1%',
    'danger-solid': '339 86.54% 40.78%', // dark:bg-danger-300 resolves to the same value
    'danger-700': '339.33 90% 80.39%',
    'foreground-600': '240 4.88% 83.92%',
    focus: '212.02 100% 46.67%',
  },
} as const

type Token = keyof (typeof TOKENS)['light']
const tok = (theme: Theme, name: Token, alpha = 1) => `hsl(${TOKENS[theme][name]} / ${alpha})`

/** TOK --ui-box-shadow-* literals. */
const SHADOWS = {
  light: {
    small: '0px 0px 5px 0px rgb(0 0 0 / 0.02), 0px 2px 10px 0px rgb(0 0 0 / 0.06), 0px 0px 1px 0px rgb(0 0 0 / 0.3)',
    medium: '0px 0px 15px 0px rgb(0 0 0 / 0.03), 0px 2px 30px 0px rgb(0 0 0 / 0.08), 0px 0px 1px 0px rgb(0 0 0 / 0.3)',
    large: '0px 0px 30px 0px rgb(0 0 0 / 0.04), 0px 30px 60px 0px rgb(0 0 0 / 0.12), 0px 0px 1px 0px rgb(0 0 0 / 0.3)',
  },
  dark: {
    small: '0px 0px 5px 0px rgb(0 0 0 / 0.05), 0px 2px 10px 0px rgb(0 0 0 / 0.2), inset 0px 0px 1px 0px rgb(255 255 255 / 0.15)',
    medium: '0px 0px 15px 0px rgb(0 0 0 / 0.06), 0px 2px 30px 0px rgb(0 0 0 / 0.22), inset 0px 0px 1px 0px rgb(255 255 255 / 0.15)',
    large: '0px 0px 30px 0px rgb(0 0 0 / 0.07), 0px 30px 60px 0px rgb(0 0 0 / 0.26), inset 0px 0px 1px 0px rgb(255 255 255 / 0.15)',
  },
} as const

/* ── Helpers ─────────────────────────────────────────────────────── */

const pageErrors = new WeakMap<Page, string[]>()
test.beforeEach(({ page }) => {
  const errors: string[] = []
  pageErrors.set(page, errors)
  page.on('pageerror', error => errors.push(error.message))
})
test.afterEach(({ page }) => {
  expect(pageErrors.get(page), 'style parity demos have no uncaught runtime errors').toEqual([])
})

async function setTheme(page: Page, theme: Theme) {
  await page.locator('html').evaluate((node, next) => {
    node.classList.remove('dark', 'light')
    node.classList.add(next)
    node.setAttribute('data-theme', next)
  }, theme)
}

async function open(page: Page, slug: string, theme: Theme = 'light') {
  const preview = new ComponentPreview(page, slug)
  await preview.goto()
  // Freeze transitions/animations so computed values are final, not mid-transition.
  await page.addStyleTag({ content: '*, *::before, *::after { transition-duration: 0s !important; transition-delay: 0s !important; animation-duration: 0s !important; animation-delay: 0s !important; }' })
  await setTheme(page, theme)
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  return preview
}

type Pseudo = '' | '::before' | '::after' | '::placeholder'

async function css(locator: Locator, prop: string, pseudo: Pseudo = ''): Promise<string> {
  return locator.evaluate((node, [p, ps]) => getComputedStyle(node, ps || null).getPropertyValue(p), [prop, pseudo] as const)
}

async function px(locator: Locator, prop: string, pseudo: Pseudo = ''): Promise<number> {
  return parseFloat(await css(locator, prop, pseudo))
}

/** Paints any CSS color onto a canvas and returns [r, g, b, a(0-255)]. */
async function paint(page: Page, color: string): Promise<number[]> {
  return page.evaluate((value) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.clearRect(0, 0, 1, 1)
    const probe = document.createElement('span')
    probe.style.color = value
    document.body.append(probe)
    const resolved = getComputedStyle(probe).color
    probe.remove()
    ctx.fillStyle = resolved
    ctx.fillRect(0, 0, 1, 1)
    return Array.from(ctx.getImageData(0, 0, 1, 1).data)
  }, color)
}

async function expectColor(locator: Locator, prop: string, expected: string, pseudo: Pseudo = '', label = '') {
  const page = locator.page()
  const want = await paint(page, expected)
  await expect.poll(async () => {
    const actual = await paint(page, await css(locator, prop, pseudo))
    return Math.max(...actual.map((channel, index) => Math.abs(channel - want[index])))
  }, { message: `${label || prop}${pseudo} should resolve to ${expected}` }).toBeLessThanOrEqual(3)
}

async function expectTransparent(locator: Locator, prop = 'background-color') {
  const value = await css(locator, prop)
  expect((await paint(locator.page(), value))[3], `${prop} should be transparent, got ${value}`).toBe(0)
}

/** Returns the first non-transparent background among the element, ::after and ::before. */
async function paintedBackground(locator: Locator): Promise<string> {
  for (const pseudo of ['', '::after', '::before'] as const) {
    const value = await css(locator, 'background-color', pseudo)
    const opacity = pseudo ? await css(locator, 'opacity', pseudo) : '1'
    if ((await paint(locator.page(), value))[3] > 0 && opacity !== '0') return value
  }
  return 'transparent'
}

/** Normalizes a reference box-shadow literal through Chromium's serializer. */
async function computedShadow(page: Page, literal: string): Promise<string> {
  return page.evaluate((value) => {
    const probe = document.createElement('div')
    probe.style.boxShadow = value
    document.body.append(probe)
    const out = getComputedStyle(probe).boxShadow
    probe.remove()
    return out
  }, literal)
}

async function rem(page: Page, value: number) {
  return value * await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))
}

async function box(locator: Locator) {
  await expect(locator).toBeVisible()
  const b = await locator.boundingBox()
  expect(b, 'element is rendered').not.toBeNull()
  return b!
}

function near(actual: number, expected: number, tolerance = 0.6) {
  expect(Math.abs(actual - expected), `expected ${actual} ≈ ${expected} (±${tolerance})`).toBeLessThanOrEqual(tolerance)
}

const item = (preview: ComponentPreview, sectionName: string, label: string) =>
  preview.section(sectionName).locator('.showcase__item').filter({
    has: preview.page.locator('.showcase__item-label', { hasText: new RegExp(`^${label}$`) }),
  })

/* ── Button — REF components/button.ts, utils/variants.ts, utils/classes.ts ─────── */

test.describe('Button parity', () => {
  test('size scale matches px/min-size/text/radius/gap tokens', async ({ page }) => {
    const preview = await open(page, 'button')
    // REF button.ts:62-64 size.sm|md|lg, UTL text-tiny/small/medium, TOK radius 8/12/14
    const sizes = {
      sm: { px: 12, py: 4, minW: 64, minH: 32, font: 0.75, line: 1, radius: 8, gap: 8 },
      md: { px: 16, py: 8, minW: 80, minH: 40, font: 0.875, line: 1.25, radius: 12, gap: 8 },
      lg: { px: 24, py: 12, minW: 96, minH: 48, font: 1, line: 1.5, radius: 14, gap: 12 },
    }
    for (const [size, s] of Object.entries(sizes)) {
      const btn = item(preview, 'Sizes', size).locator('.btn')
      await expect(btn, `${size} padding-left`).toHaveCSS('padding-left', `${s.px}px`)
      await expect(btn, `${size} padding-right`).toHaveCSS('padding-right', `${s.px}px`)
      await expect(btn, `${size} padding-top`).toHaveCSS('padding-top', `${s.py}px`)
      await expect(btn, `${size} min-width`).toHaveCSS('min-width', `${s.minW}px`)
      await expect(btn, `${size} min-height`).toHaveCSS('min-height', `${s.minH}px`)
      await expect(btn, `${size} font-size`).toHaveCSS('font-size', `${await rem(page, s.font)}px`)
      await expect(btn, `${size} line-height`).toHaveCSS('line-height', `${await rem(page, s.line)}px`)
      await expect(btn, `${size} radius`).toHaveCSS('border-top-left-radius', `${s.radius}px`)
      await expect(btn, `${size} gap`).toHaveCSS('column-gap', `${s.gap}px`)
      // REF button.ts:28-49 base
      await expect(btn).toHaveCSS('font-weight', '400')
      await expect(btn).toHaveCSS('display', 'inline-flex')
      await expect(btn).toHaveCSS('align-items', 'center')
      await expect(btn).toHaveCSS('justify-content', 'center')
      await expect(btn).toHaveCSS('overflow', 'hidden')
      await expect(btn).toHaveCSS('box-sizing', 'border-box')
      await expect(btn).toHaveCSS('cursor', 'pointer')
      const b = await box(btn)
      expect(b.height).toBeGreaterThanOrEqual(s.minH - 0.5)
      expect(b.width).toBeGreaterThanOrEqual(s.minW - 0.5)
    }
  })

  test('radius variants map to none/small/medium/large/full', async ({ page }) => {
    const preview = await open(page, 'button')
    // REF button.ts radius: none|sm|md|lg|full
    const radii: Record<string, number> = { none: 0, sm: 8, md: 12, lg: 14 }
    for (const [name, value] of Object.entries(radii)) {
      await expect(item(preview, 'Radius', name).locator('.btn')).toHaveCSS('border-top-left-radius', `${value}px`)
    }
    const pill = item(preview, 'Radius', 'full').locator('.btn')
    expect(await px(pill, 'border-top-left-radius')).toBeGreaterThanOrEqual((await box(pill)).height / 2)
  })

  test('icon-only buttons are square and drop horizontal padding', async ({ page }) => {
    const preview = await open(page, 'button')
    // REF button.ts isIconOnly.true "px-0 !gap-0" + compound min-w-8 w-8 h-8 / 10 / 12
    for (const [size, edge] of [['sm', 32], ['md', 40], ['lg', 48]] as const) {
      const btn = item(preview, 'Icon only', size).locator('.btn')
      await expect(btn).toHaveCSS('padding-left', '0px')
      await expect(btn).toHaveCSS('padding-right', '0px')
      const b = await box(btn)
      near(b.width, edge)
      near(b.height, edge)
    }
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`solid colors use UMSystem tokens (${theme})`, async ({ page }) => {
      const preview = await open(page, 'button', theme)
      // REF utils/variants.ts:2-10 solid.*  (danger: bg-danger-600 text-white dark:bg-danger-300)
      const expected: Record<string, [Token, string]> = {
        default: ['default', tok(theme, 'default-foreground')],
        primary: ['primary', tok(theme, 'primary-foreground')],
        secondary: ['secondary', 'hsl(0 0% 100%)'],
        success: ['success', 'hsl(0 0% 0%)'],
        warning: ['warning', 'hsl(0 0% 0%)'],
        danger: ['danger-solid', 'hsl(0 0% 100%)'],
      }
      for (const [color, [bg, fg]] of Object.entries(expected)) {
        const btn = item(preview, 'Colors - solid', color).locator('.btn')
        await expectColor(btn, 'background-color', tok(theme, bg), '', `solid ${color} bg`)
        await expectColor(btn, 'color', fg, '', `solid ${color} text`)
      }
    })

    test(`primary variants paint borders, fills and text from tokens (${theme})`, async ({ page }) => {
      const preview = await open(page, 'button', theme)
      const v = (name: string) => item(preview, 'Variants', name).locator('.btn')
      // REF button.ts:54-60 variant + utils/variants.ts bordered/flat/faded/light/ghost primary
      await expect(v('bordered')).toHaveCSS('border-top-width', '2px')
      await expectColor(v('bordered'), 'border-top-color', tok(theme, 'primary'), '', 'bordered border')
      await expectTransparent(v('bordered'))
      await expectColor(v('bordered'), 'color', tok(theme, 'primary-700'), '', 'bordered text')

      await expectColor(v('flat'), 'background-color', tok(theme, 'primary', 0.2), '', 'flat bg (bg-primary/20)')
      await expectColor(v('flat'), 'color', tok(theme, 'primary-800'), '', 'flat text')

      await expectTransparent(v('light'))
      await expectColor(v('light'), 'color', tok(theme, 'primary-700'), '', 'light text')

      await expect(v('faded')).toHaveCSS('border-top-width', '2px')
      await expectColor(v('faded'), 'border-top-color', tok(theme, 'default'), '', 'faded border')
      await expectColor(v('faded'), 'background-color', tok(theme, 'default-100'), '', 'faded bg')
      await expectColor(v('faded'), 'color', tok(theme, 'primary-700'), '', 'faded text')

      // REF variants.ts shadow.primary "shadow-lg shadow-primary/40 bg-primary"
      await expectColor(v('shadow'), 'background-color', tok(theme, 'primary'), '', 'shadow bg')
      expect(await css(v('shadow'), 'box-shadow')).not.toBe('none')

      await expect(v('ghost')).toHaveCSS('border-top-width', '2px')
      await expectColor(v('ghost'), 'border-top-color', tok(theme, 'primary'), '', 'ghost border')
      await expectTransparent(v('ghost'))
      await expectColor(v('ghost'), 'color', tok(theme, 'primary-700'), '', 'ghost text')
      // REF button.ts:302-306 ghost primary hover → bg-primary text-primary-foreground
      await v('ghost').hover()
      await expectColor(v('ghost'), 'background-color', tok(theme, 'primary'), '', 'ghost hover bg')
      await expectColor(v('ghost'), 'color', tok(theme, 'primary-foreground'), '', 'ghost hover text')
    })
  }

  test('ghost danger hover uses danger-600 with white text', async ({ page }) => {
    const preview = await open(page, 'button', 'light')
    // REF button.ts:334-338
    const btn = item(preview, 'Colors - ghost', 'danger').locator('.btn')
    await expectColor(btn, 'color', tok('light', 'danger-700'), '', 'ghost danger text')
    await btn.hover()
    await expectColor(btn, 'background-color', tok('light', 'danger-solid'), '', 'ghost danger hover bg')
    await expectColor(btn, 'color', 'hsl(0 0% 100%)', '', 'ghost danger hover text')
  })

  test('disabled uses opacity-disabled and blocks pointer events; full width stretches', async ({ page }) => {
    const preview = await open(page, 'button')
    // REF button.ts isDisabled "opacity-disabled pointer-events-none", TOK --ui-disabled-opacity 0.5
    const disabled = item(preview, 'States', 'disabled').locator('.btn')
    await expect(disabled).toHaveCSS('opacity', '0.5')
    await expect(disabled).toHaveCSS('pointer-events', 'none')
    // REF button.ts fullWidth "w-full"
    const full = preview.section('Full width').locator('.btn')
    const row = preview.section('Full width').locator('.showcase__row')
    expect((await box(full)).width).toBeGreaterThanOrEqual((await box(row)).width * 0.95)
  })

  test('keyboard focus ring is a 2px focus outline with 2px offset', async ({ page }) => {
    const preview = await open(page, 'button')
    // REF utils/classes.ts dataFocusVisibleClasses: outline-2 outline-focus outline-offset-2
    const first = item(preview, 'Sizes', 'sm').locator('.btn')
    const second = item(preview, 'Sizes', 'md').locator('.btn')
    await first.focus()
    await page.keyboard.press('Tab')
    await expect(second).toBeFocused()
    await expect(second).toHaveCSS('outline-style', 'solid')
    await expect(second).toHaveCSS('outline-width', '2px')
    await expect(second).toHaveCSS('outline-offset', '2px')
    await expectColor(second, 'outline-color', tok('light', 'focus'), '', 'focus outline')
  })

  test('press feedback scales to 0.97', async ({ page }) => {
    const preview = await open(page, 'button')
    // REF button.ts:47 "transform-gpu data-[pressed=true]:scale-[0.97]"
    const btn = item(preview, 'Sizes', 'lg').locator('.btn')
    const rest = await box(btn)
    await btn.hover()
    await page.mouse.down()
    await expect.poll(async () => (await box(btn)).width / rest.width).toBeCloseTo(0.97, 2)
    await page.mouse.up()
    await expect.poll(async () => (await box(btn)).width).toBeCloseTo(rest.width, 0)
  })

  test('button group squares inner corners and collapses adjacent borders', async ({ page }) => {
    const preview = await open(page, 'button')
    // REF button.ts:341-355 isInGroup → rounded-none first:rounded-s-medium last:rounded-e-medium
    // REF utils/classes.ts collapseAdjacentVariantBorders → ms-[calc(var(--ui-border-width-medium)*-1)]
    const buttons = preview.section('Button Group').locator('.btn')
    await expect(buttons).toHaveCount(3)
    const [left, center, right] = [buttons.nth(0), buttons.nth(1), buttons.nth(2)]
    await expect(left).toHaveCSS('border-top-left-radius', '12px')
    await expect(left).toHaveCSS('border-top-right-radius', '0px')
    await expect(center).toHaveCSS('border-top-left-radius', '0px')
    await expect(center).toHaveCSS('border-top-right-radius', '0px')
    await expect(right).toHaveCSS('border-top-left-radius', '0px')
    await expect(right).toHaveCSS('border-top-right-radius', '12px')
    const [a, b] = [await box(left), await box(center)]
    near(b.x, a.x + a.width - 2, 1)
  })
})

/* ── Input — REF components/input.ts ─────────────────────────────────────────── */

test.describe('Input parity', () => {
  test('field wrapper has fixed h-8/h-10/h-12 heights, padding, radius and text-small input', async ({ page }) => {
    const preview = await open(page, 'input')
    // REF input.ts:56 inputWrapper base "px-3 gap-3"; :152-169 size sm|md|lg
    const sizes = {
      sm: { h: 32, px: 8, radius: 8, font: 0.875 },
      md: { h: 40, px: 12, radius: 12, font: 0.875 },
      lg: { h: 48, px: 12, radius: 14, font: 1 },
    }
    const wrappers = preview.section('Sizes').locator('.input-field-wrapper')
    const inputs = preview.section('Sizes').locator('input.input')
    for (const [i, [size, s]] of Object.entries(sizes).entries()) {
      const wrapper = wrappers.nth(i)
      near((await box(wrapper)).height, s.h, 0.5)
      await expect(wrapper, `${size} padding-left`).toHaveCSS('padding-left', `${s.px}px`)
      await expect(wrapper, `${size} padding-right`).toHaveCSS('padding-right', `${s.px}px`)
      await expect(wrapper, `${size} radius`).toHaveCSS('border-top-left-radius', `${s.radius}px`)
      await expect(inputs.nth(i), `${size} input font-size`).toHaveCSS('font-size', `${await rem(page, s.font)}px`)
      await expect(inputs.nth(i)).toHaveCSS('font-weight', '400')
    }
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`variants use default-100/200 surfaces and 2px borders (${theme})`, async ({ page }) => {
      const preview = await open(page, 'input', theme)
      const wrappers = preview.section('Variants').locator('.input-field-wrapper')
      const [flat, bordered, faded, underlined] = [0, 1, 2, 3].map(i => wrappers.nth(i))
      // REF input.ts:93-98 flat
      await expectColor(flat, 'background-color', tok(theme, 'default-100'), '', 'flat bg')
      await flat.hover()
      await expectColor(flat, 'background-color', tok(theme, 'default-200'), '', 'flat hover bg')
      // REF input.ts:108-115 bordered
      await expect(bordered).toHaveCSS('border-top-width', '2px')
      await expectColor(bordered, 'border-top-color', tok(theme, 'default-200'), '', 'bordered border')
      await bordered.locator('input').focus()
      await expectColor(bordered, 'border-top-color', tok(theme, 'foreground'), '', 'bordered focus-within border')
      // REF input.ts:100-106 faded
      await expect(faded).toHaveCSS('border-top-width', '2px')
      await expectColor(faded, 'background-color', tok(theme, 'default-100'), '', 'faded bg')
      await expectColor(faded, 'border-top-color', tok(theme, 'default-200'), '', 'faded border')
      // REF input.ts:117-130 underlined: border-b medium, !rounded-none, !px-1
      await expect(underlined).toHaveCSS('border-bottom-width', '2px')
      await expect(underlined).toHaveCSS('border-top-width', '0px')
      await expect(underlined).toHaveCSS('border-bottom-left-radius', '0px')
      await expect(underlined).toHaveCSS('padding-left', '4px')
      await expectColor(underlined, 'border-bottom-color', tok(theme, 'default-200'), '', 'underlined border')
    })

    test(`helper text uses text-tiny with foreground-600 / danger-700 (${theme})`, async ({ page }) => {
      const preview = await open(page, 'input', theme)
      const states = preview.section('States')
      // REF input.ts:88-89 description "text-tiny text-foreground-600", errorMessage "text-tiny text-danger-700"
      const description = states.locator('.input-description').first()
      const error = states.locator('.input-error').first()
      await expect(description).toHaveCSS('font-size', `${await rem(page, 0.75)}px`)
      await expectColor(description, 'color', tok(theme, 'foreground-600'), '', 'description text')
      await expect(error).toHaveCSS('font-size', `${await rem(page, 0.75)}px`)
      await expectColor(error, 'color', tok(theme, 'danger-700'), '', 'error text')
      // REF input.ts:59 placeholder:text-foreground-600
      await expectColor(states.locator('input.input').first(), 'color', tok(theme, 'foreground-600'), '::placeholder', 'placeholder')
    })
  }

  test('inputs are full width by default', async ({ page }) => {
    const preview = await open(page, 'input')
    // REF input.ts:193 defaultVariants.fullWidth true
    const wrapper = preview.section('Variants').locator('.input-wrapper').first()
    const host = preview.section('Variants').locator('um-input').first()
    near((await box(wrapper)).width, (await box(host)).width, 1)
  })
})

/* ── Checkbox — REF components/checkbox.ts ───────────────────────────────────── */

test.describe('Checkbox parity', () => {
  test('box sizes, radii and label gap', async ({ page }) => {
    const preview = await open(page, 'checkbox')
    // REF checkbox.ts:86-113 size.* "w-4 h-4 me-2" radius calc(--ui-radius-medium*0.5|0.6|0.7); label text-small|medium|large
    const sizes = { sm: [16, 6, 0.875], md: [20, 7.2, 1], lg: [24, 8.4, 1.125] } as const
    for (const [size, [edge, radius, font]] of Object.entries(sizes)) {
      const root = item(preview, 'Sizes', size).locator('.checkbox')
      const wrapper = root.locator('.checkbox-input')
      const b = await box(wrapper)
      near(b.width, edge)
      near(b.height, edge)
      near(await px(wrapper, 'border-top-left-radius'), radius, 0.15)
      const label = root.locator('.checkbox-label')
      await expect(label).toHaveCSS('font-size', `${await rem(page, font)}px`)
      near((await box(label)).x - (b.x + b.width), 8, 1)
    }
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`unchecked border and checked fills follow tokens (${theme})`, async ({ page }) => {
      const preview = await open(page, 'checkbox', theme)
      // REF checkbox.ts:31-45 before:border-2 before:border-default
      const unchecked = item(preview, 'States', 'unchecked').locator('.checkbox-input')
      const ownBorder = await px(unchecked, 'border-top-width')
      const pseudo: Pseudo = ownBorder > 0 ? '' : '::before'
      expect(await px(unchecked, 'border-top-width', pseudo), 'unchecked border width').toBe(2)
      await expectColor(unchecked, 'border-top-color', tok(theme, 'default'), pseudo, 'unchecked border')
      // REF checkbox.ts color.* after:bg-<color>
      for (const [color, token] of [['primary', 'primary'], ['secondary', 'secondary'], ['success', 'success'], ['default', 'default']] as const) {
        const wrapper = item(preview, 'Colors', color).locator('.checkbox-input')
        const painted = await paintedBackground(wrapper)
        const [actual, want] = [await paint(page, painted), await paint(page, tok(theme, token))]
        for (let i = 0; i < 4; i++) expect(Math.abs(actual[i] - want[i]), `checked ${color} fill ${painted}`).toBeLessThanOrEqual(3)
      }
    })
  }

  test('disabled and line-through states', async ({ page }) => {
    const preview = await open(page, 'checkbox')
    await expect(item(preview, 'States', 'disabled').locator('.checkbox')).toHaveCSS('opacity', '0.5')
    // REF checkbox.ts:146-159 lineThrough: label before:h-0.5 before:bg-foreground before:w-full + opacity-60 when selected
    const label = preview.section('Line-through').locator('.checkbox-label')
    await expect(label).toHaveCSS('opacity', '0.6')
    const strike = (await css(label, 'text-decoration-line')).includes('line-through')
    if (!strike) {
      expect(await px(label, 'height', '::before'), 'strike bar height (h-0.5)').toBe(2)
      near(await px(label, 'width', '::before'), (await box(label)).width, 1)
      await expectColor(label, 'background-color', tok('light', 'foreground'), '::before', 'strike bar')
    }
  })
})

/* ── Switch — REF components/toggle.ts ───────────────────────────────────────── */

test.describe('Switch parity', () => {
  test('track/thumb geometry for each size, checked and unchecked', async ({ page }) => {
    const preview = await open(page, 'switch')
    // REF toggle.ts:35-47 wrapper px-1 rounded-full; :104-136 sm w-10 h-6 / md w-12 h-7 / lg w-14 h-8, thumb w-4/5/6
    const sizes = { sm: [40, 24, 16, 0.875], md: [48, 28, 20, 1], lg: [56, 32, 24, 1.125] } as const
    for (const [size, [w, h, thumb, font]] of Object.entries(sizes)) {
      const root = item(preview, 'Sizes', size).locator('.switch')
      const wrapper = root.locator('.switch-wrapper')
      const knob = root.locator('.switch-thumb')
      const wb = await box(wrapper)
      near(wb.width, w)
      near(wb.height, h)
      expect(await px(wrapper, 'border-top-left-radius')).toBeGreaterThanOrEqual(h / 2)
      const tb = await box(knob)
      near(tb.width, thumb)
      near(tb.height, thumb)
      // selected: thumb pinned to the trailing padding edge (px-1 = 4px)
      near(tb.x + tb.width, wb.x + wb.width - 4, 1)
      // REF toggle.ts label "ms-2" + text-small|medium|large
      const label = root.locator('.switch-label')
      await expect(label).toHaveCSS('font-size', `${await rem(page, font)}px`)
      near((await box(label)).x - (wb.x + wb.width), 8, 1)
    }
    const off = item(preview, 'States', 'unchecked').locator('.switch')
    const [wb, tb] = [await box(off.locator('.switch-wrapper')), await box(off.locator('.switch-thumb'))]
    near(tb.x, wb.x + 4, 1)
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`track colors and white thumb (${theme})`, async ({ page }) => {
      const preview = await open(page, 'switch', theme)
      // REF toggle.ts:43 bg-default-200; :65-101 group-data-[selected]:bg-<color>; thumb bg-white shadow-small
      await expectColor(item(preview, 'States', 'unchecked').locator('.switch-wrapper'), 'background-color', tok(theme, 'default-200'), '', 'off track')
      for (const [color, token] of [['primary', 'primary'], ['secondary', 'secondary'], ['success', 'success'], ['warning', 'warning']] as const) {
        await expectColor(item(preview, 'Colors', color).locator('.switch-wrapper'), 'background-color', tok(theme, token), '', `${color} track`)
      }
      const thumb = item(preview, 'States', 'checked').locator('.switch-thumb')
      await expectColor(thumb, 'background-color', 'hsl(0 0% 100%)', '', 'thumb')
      expect(await css(thumb, 'box-shadow')).toBe(await computedShadow(page, SHADOWS[theme].small))
    })
  }

  test('disabled switches use opacity-disabled', async ({ page }) => {
    const preview = await open(page, 'switch')
    // REF toggle.ts:139-141 isDisabled base "opacity-disabled pointer-events-none"
    await expect(item(preview, 'States', 'disabled on').locator('.switch')).toHaveCSS('opacity', '0.5')
    await expect(item(preview, 'States', 'disabled off').locator('.switch')).toHaveCSS('opacity', '0.5')
  })
})

/* ── Chip — REF components/chip.ts ───────────────────────────────────────────── */

test.describe('Chip parity', () => {
  test('size scale and default full radius', async ({ page }) => {
    const preview = await open(page, 'chip')
    // REF chip.ts size sm "px-1 h-6 text-tiny" content px-1 / md "px-1 h-7 text-small" content px-2 / lg "px-2 h-8 text-medium" content px-2
    const sizes = { sm: [24, 4, 4, 0.75], md: [28, 4, 8, 0.875], lg: [32, 8, 8, 1] } as const
    for (const [size, [h, basePx, contentPx, font]] of Object.entries(sizes)) {
      const chip = item(preview, 'Sizes', size).locator('.chip')
      near((await box(chip)).height, h)
      await expect(chip, `${size} base padding`).toHaveCSS('padding-left', `${basePx}px`)
      await expect(chip, `${size} font-size`).toHaveCSS('font-size', `${await rem(page, font)}px`)
      await expect(chip.locator('.chip-content'), `${size} content padding`).toHaveCSS('padding-left', `${contentPx}px`)
      // REF chip.ts defaultVariants.radius "full"
      expect(await px(chip, 'border-top-left-radius')).toBeGreaterThanOrEqual(h / 2)
      await expect(chip).toHaveCSS('white-space', 'nowrap')
    }
    const radii: Record<string, number> = { none: 0, sm: 8, md: 12, lg: 14 }
    for (const [name, value] of Object.entries(radii)) {
      await expect(item(preview, 'Radius', name).locator('.chip')).toHaveCSS('border-top-left-radius', `${value}px`)
    }
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`variant colors follow shared colorVariants (${theme})`, async ({ page }) => {
      const preview = await open(page, 'chip', theme)
      const v = (name: string) => item(preview, 'Variants', name).locator('.chip')
      // REF utils/color-compound-variants.ts → utils/variants.ts
      await expectColor(v('solid'), 'background-color', tok(theme, 'primary'), '', 'solid bg')
      await expectColor(v('solid'), 'color', tok(theme, 'primary-foreground'), '', 'solid text')
      await expect(v('bordered')).toHaveCSS('border-top-width', '2px')
      await expectColor(v('bordered'), 'border-top-color', tok(theme, 'primary'), '', 'bordered border')
      await expectColor(v('bordered'), 'color', tok(theme, 'primary-700'), '', 'bordered text')
      await expectColor(v('flat'), 'background-color', tok(theme, 'primary', 0.2), '', 'flat bg')
      await expectColor(v('flat'), 'color', tok(theme, 'primary-800'), '', 'flat text')
      await expectColor(v('faded'), 'background-color', tok(theme, 'default-100'), '', 'faded bg')
      await expectColor(v('faded'), 'border-top-color', tok(theme, 'default'), '', 'faded border')
      // REF chip.ts variant.dot "border-medium border-default text-foreground bg-transparent"
      await expect(v('dot')).toHaveCSS('border-top-width', '2px')
      await expectColor(v('dot'), 'border-top-color', tok(theme, 'default'), '', 'dot border')
      await expectColor(v('dot'), 'color', tok(theme, 'foreground'), '', 'dot text')
      await expectTransparent(v('dot'))
      const danger = item(preview, 'Colors', 'danger').locator('.chip')
      await expectColor(danger, 'background-color', tok(theme, 'danger-solid'), '', 'solid danger bg')
      await expectColor(danger, 'color', 'hsl(0 0% 100%)', '', 'solid danger text')
    })
  }

  test('dot indicator, closeable button and disabled state', async ({ page }) => {
    const preview = await open(page, 'chip')
    // REF chip.ts dot "w-2 h-2 ml-1 rounded-full" + color.success "bg-success"
    const dot = preview.section('With dot').locator('.chip-dot')
    const b = await box(dot)
    near(b.width, 8)
    near(b.height, 8)
    await expect(dot).toHaveCSS('margin-left', '4px')
    await expectColor(dot, 'background-color', tok('light', 'success'), '', 'dot fill')
    // REF chip.ts closeButton "opacity-70 hover:opacity-100"
    const close = preview.section('Closeable').getByRole('button', { name: 'Close' })
    await expect(close).toHaveCSS('opacity', '0.7')
    await close.hover()
    await expect(close).toHaveCSS('opacity', '1')
    await expect(preview.section('Disabled').locator('.chip')).toHaveCSS('opacity', '0.5')
  })
})

/* ── Card — REF components/card.ts ───────────────────────────────────────────── */

test.describe('Card parity', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`surface, radius, slot padding and shadow tokens (${theme})`, async ({ page }) => {
      const preview = await open(page, 'card', theme)
      const card = preview.section('With header/body/footer').locator('.card')
      // REF card.ts:23-35 base bg-content1 text-foreground flex-col overflow-hidden; defaultVariants radius lg
      await expectColor(card, 'background-color', tok(theme, 'content1'), '', 'card surface')
      await expectColor(card, 'color', tok(theme, 'foreground'), '', 'card text')
      await expect(card).toHaveCSS('display', 'flex')
      await expect(card).toHaveCSS('flex-direction', 'column')
      await expect(card).toHaveCSS('overflow', 'hidden')
      await expect(card).toHaveCSS('border-top-left-radius', '14px')
      // REF card.ts header/body/footer "p-3"
      for (const slot of ['.card-header', '.card-body', '.card-footer']) {
        await expect(card.locator(slot), `${slot} padding`).toHaveCSS('padding-top', '12px')
        await expect(card.locator(slot), `${slot} padding`).toHaveCSS('padding-left', '12px')
      }
      // REF card.ts:76-88 shadow sm|md|lg → shadow-small|medium|large
      expect(await css(card, 'box-shadow')).toBe(await computedShadow(page, SHADOWS[theme].medium))
      const shadows = preview.section('Shadow variants').locator('.card')
      expect(await css(shadows.nth(0), 'box-shadow')).toBe(await computedShadow(page, SHADOWS[theme].small))
      expect(await css(shadows.nth(1), 'box-shadow')).toBe(await computedShadow(page, SHADOWS[theme].medium))
      expect(await css(shadows.nth(2), 'box-shadow')).toBe(await computedShadow(page, SHADOWS[theme].large))
    })
  }
})

/* ── Tabs — REF components/tabs.ts ───────────────────────────────────────────── */

test.describe('Tabs parity', () => {
  test('list and tab geometry per size', async ({ page }) => {
    const preview = await open(page, 'tabs')
    // REF tabs.ts:27-37 tabList "p-1 gap-2 bg-default-100"; :39-44 tab "px-3 py-1"; :107-121 size
    const sizes = { sm: [28, 0.75, 8, 12], md: [32, 0.875, 8, 12], lg: [36, 1, 12, 14] } as const
    for (const [size, [h, font, tabRadius, listRadius]] of Object.entries(sizes)) {
      const scope = item(preview, 'Sizes', size)
      const list = scope.locator('.tabs-list')
      await expect(list).toHaveCSS('padding-top', '4px')
      await expect(list).toHaveCSS('column-gap', '8px')
      await expect(list, `${size} list radius`).toHaveCSS('border-top-left-radius', `${listRadius}px`)
      const tab = scope.locator('.tab').first()
      await expect(tab).toHaveCSS('border-top-width', '0px')
      await expectTransparent(tab)
      near((await box(tab)).height, h)
      await expect(tab).toHaveCSS('padding-left', '12px')
      await expect(tab, `${size} tab font`).toHaveCSS('font-size', `${await rem(page, font)}px`)
      await expect(tab, `${size} tab radius`).toHaveCSS('border-top-left-radius', `${tabRadius}px`)
    }
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`list surface, selected cursor and variants (${theme})`, async ({ page }) => {
      const preview = await open(page, 'tabs', theme)
      const primary = item(preview, 'Sizes', 'md')
      await expectColor(primary.locator('.tabs-list'), 'background-color', tok(theme, 'default-100'), '', 'tab list surface')
      // REF tabs.ts:206-212 primary cursor = solid.primary, selected text primary-foreground
      await expectColor(primary.locator('.tab-cursor'), 'background-color', tok(theme, 'primary'), '', 'primary cursor')
      await expectColor(primary.locator('.tab[aria-selected="true"]'), 'color', tok(theme, 'primary-foreground'), '', 'selected text')
      // REF tabs.ts:198-204 default cursor "bg-background dark:bg-default shadow-small"
      const defaultCursor = item(preview, 'Colors', 'default').locator('.tab-cursor')
      await expectColor(defaultCursor, 'background-color', theme === 'dark' ? tok(theme, 'default') : tok(theme, 'background'), '', 'default cursor')
      expect(await css(defaultCursor, 'box-shadow')).toBe(await computedShadow(page, SHADOWS[theme].small))
      // REF tabs.ts:93 light → transparent list; :96 bordered → border-medium border-default-200
      await expectTransparent(item(preview, 'Variants', 'light').locator('.tabs-list'))
      const light = item(preview, 'Variants', 'light')
      await expect(light.locator('.tab-cursor')).toBeVisible()
      await expectColor(light.locator('.tab-cursor'), 'background-color', tok(theme, 'primary'), '', 'light selected cursor')
      await expectColor(light.locator('.tab[aria-selected="true"]'), 'color', tok(theme, 'primary-foreground'), '', 'light selected text')
      const bordered = item(preview, 'Variants', 'bordered').locator('.tabs-list')
      await expectTransparent(bordered)
      await expect(bordered).toHaveCSS('border-top-width', '2px')
      await expectColor(bordered, 'border-top-color', tok(theme, 'default-200'), '', 'bordered list border')
    })
  }

  test('disabled tab is dimmed to 30% with not-allowed cursor', async ({ page }) => {
    const preview = await open(page, 'tabs')
    // REF tabs.ts:53-54
    const disabled = preview.section('Disabled tab').getByRole('tab', { name: 'Disabled' })
    await expect(disabled).toHaveCSS('opacity', '0.3')
    await expect(disabled).toHaveCSS('cursor', 'not-allowed')
  })
})

/* ── Avatar — REF components/avatar.ts ───────────────────────────────────────── */

test.describe('Avatar parity', () => {
  test('sizes, full radius and solid colors', async ({ page }) => {
    const preview = await open(page, 'avatar')
    // REF avatar.ts:62-72 sm w-8 h-8 text-tiny / md w-10 h-10 text-tiny / lg w-14 h-14 text-small; defaultVariants radius full
    for (const [size, edge, font] of [['sm', 32, 0.75], ['md', 40, 0.75], ['lg', 56, 0.875]] as const) {
      const avatar = item(preview, 'Sizes', size).locator('.avatar')
      const b = await box(avatar)
      near(b.width, edge)
      near(b.height, edge)
      await expect(avatar).toHaveCSS('font-size', `${await rem(page, font)}px`)
      expect(await px(avatar, 'border-top-left-radius')).toBeGreaterThanOrEqual(edge / 2)
    }
    // REF avatar.ts:73+ color.* = colorVariants.solid.*
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme)
      await expectColor(item(preview, 'Colors', 'primary').locator('.avatar'), 'background-color', tok(theme, 'primary'), '', `${theme} primary avatar`)
      await expectColor(item(preview, 'Colors', 'secondary').locator('.avatar'), 'background-color', tok(theme, 'secondary'), '', `${theme} secondary avatar`)
      await expectColor(item(preview, 'Colors', 'default').locator('.avatar'), 'background-color', tok(theme, 'default'), '', `${theme} default avatar`)
      await expectColor(item(preview, 'Colors', 'danger').locator('.avatar'), 'background-color', tok(theme, 'danger-solid'), '', `${theme} danger avatar`)
    }
  })

  test('disabled avatar uses opacity-disabled', async ({ page }) => {
    const preview = await open(page, 'avatar')
    await expect(preview.section('Disabled').locator('.avatar')).toHaveCSS('opacity', '0.5')
  })
})
