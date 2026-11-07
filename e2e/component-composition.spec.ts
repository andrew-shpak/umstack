import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { ComponentPreview } from './pages/component-preview.js'

/*
 * Keyboard, form, theme and mobile composition coverage against existing playground demos.
 * Behavioral expectations follow the UMSystem UI reference (react-aria based components in
 * umsystem-ui/app/src/components/ui, read-only) and the WAI-ARIA APG patterns they implement:
 *   - Tabs.tsx: automatic activation, arrows wrap, Home/End, disabled tabs skipped
 *   - Checkbox.tsx / Switch.tsx: Space toggles, readonly keeps value, disabled is inert
 *   - Radio.tsx: roving tabindex, arrows move selection and wrap
 *   - Modal.tsx: focus moves inside, Escape closes, focus restores to the trigger
 * Visual tokens referenced in theme checks come from umsystem-ui/app/styles/ui-tokens.css.
 */

const pageErrors = new WeakMap<Page, string[]>()
test.beforeEach(({ page }) => {
  const errors: string[] = []
  pageErrors.set(page, errors)
  page.on('pageerror', error => errors.push(error.message))
})
test.afterEach(({ page }) => {
  expect(pageErrors.get(page), 'composed demos have no uncaught runtime errors').toEqual([])
})

async function open(page: Page, slug: string) {
  const preview = new ComponentPreview(page, slug)
  await preview.goto()
  return preview
}

async function setTheme(page: Page, theme: 'light' | 'dark') {
  await page.locator('html').evaluate((node, next) => {
    node.classList.remove('dark', 'light')
    node.classList.add(next)
    node.setAttribute('data-theme', next)
  }, theme)
}

const style = (locator: Locator, prop: string) =>
  locator.evaluate((node, p) => getComputedStyle(node).getPropertyValue(p), prop)

/* ── Forms ─────────────────────────────────────────────────────────── */

test.describe('Form composition', () => {
  test('keyboard-only submit: Enter in an invalid field blocks, Tab reaches Save, Enter submits, Reset clears', async ({ page }) => {
    const preview = await open(page, 'form')
    const input = preview.preview.getByRole('textbox', { name: 'Email' })
    const save = preview.preview.getByRole('button', { name: 'Save', exact: true })
    const reset = preview.preview.getByRole('button', { name: 'Reset', exact: true })
    const output = preview.preview.locator('output')

    await input.focus()
    await page.keyboard.press('Enter')
    await expect(output, 'native validation blocks implicit submission of an empty required field').toBeEmpty()
    await expect(input).toBeFocused()
    expect(await input.evaluate((node: HTMLInputElement) => node.validity.valueMissing)).toBe(true)

    await page.keyboard.type('not-an-email')
    await page.keyboard.press('Enter')
    await expect(output, 'type=email mismatch blocks submission').toBeEmpty()

    await input.fill('')
    await page.keyboard.type('person@example.com')
    await page.keyboard.press('Enter')
    await expect(output, 'implicit submission via Enter').toHaveText('Saved person@example.com')

    await input.focus()
    await page.keyboard.press('Tab')
    await expect(save, 'Save is the next tab stop after the field').toBeFocused()
    await input.fill('second@example.com')
    await save.focus()
    await page.keyboard.press('Enter')
    await expect(output).toHaveText('Saved second@example.com')
    await expect(page).toHaveURL(/#form$/)

    await page.keyboard.press('Tab')
    await expect(reset).toBeFocused()
    await page.keyboard.press('Space')
    await expect(input).toHaveValue('')
  })

  test('um-input exposes label, required and error semantics and accepts typing', async ({ page }) => {
    const preview = await open(page, 'input')
    const states = preview.section('States')
    const required = states.getByRole('textbox', { name: /Required/ })
    await expect(required).toHaveAttribute('required', '')
    const errored = states.getByRole('textbox', { name: 'With error' })
    await expect(errored).toHaveAttribute('aria-invalid', 'true')
    await expect(errored).toHaveAccessibleDescription(/This field is required/)
    await expect(states.getByRole('textbox', { name: 'With description' })).toHaveAccessibleDescription(/Helper text below the field/)
    await expect(states.getByRole('textbox', { name: 'Disabled' })).toBeDisabled()
    const readonly = states.getByRole('textbox', { name: 'Readonly' })
    await expect(readonly).toHaveAttribute('readonly', '')
    await readonly.focus()
    await page.keyboard.type('xyz')
    await expect(readonly).toHaveValue('Read only value')

    const typed = preview.section('Variants').getByRole('textbox', { name: 'flat' })
    await typed.focus()
    await page.keyboard.type('hello')
    await expect(typed).toHaveValue('hello')
  })

  test('checkbox: Space toggles, indeterminate is exposed, disabled is inert', async ({ page }) => {
    const preview = await open(page, 'checkbox')
    const states = preview.section('States')
    const unchecked = states.getByRole('checkbox', { name: 'Unchecked' })
    await expect(unchecked).not.toBeChecked()
    await unchecked.focus()
    await page.keyboard.press('Space')
    await expect(unchecked).toBeChecked()
    await page.keyboard.press('Space')
    await expect(unchecked).not.toBeChecked()
    await expect(states.getByRole('checkbox', { name: 'Indeterminate' })).toBeChecked({ indeterminate: true })
    const disabled = states.getByRole('checkbox', { name: 'Disabled' })
    await expect(disabled).toBeDisabled()
    await disabled.click({ force: true })
    await expect(disabled).toBeChecked()
    // Clicking the visible label toggles too.
    await states.locator('.checkbox-label', { hasText: /^Checked$/ }).click()
    await expect(states.getByRole('checkbox', { name: 'Checked', exact: true })).not.toBeChecked()
  })

  test('switch: Space toggles, readonly keeps its value, disabled is inert', async ({ page }) => {
    const preview = await open(page, 'switch')
    const states = preview.section('States')
    const off = states.getByRole('switch', { name: 'Unchecked' })
    await off.focus()
    await page.keyboard.press('Space')
    await expect(off).toBeChecked()
    await page.keyboard.press('Space')
    await expect(off).not.toBeChecked()
    const readonly = states.getByRole('switch', { name: 'Readonly' })
    await readonly.focus()
    await expect(readonly).toBeFocused()
    await page.keyboard.press('Space')
    await expect(readonly, 'readonly ignores keyboard').toBeChecked()
    await states.locator('.switch', { hasText: 'Readonly' }).click()
    await expect(readonly, 'readonly ignores pointer').toBeChecked()
    await expect(states.getByRole('switch', { name: 'Disabled on' })).toBeDisabled()
  })

  test('radio group: arrows move selection with roving focus and wrap', async ({ page }) => {
    const preview = await open(page, 'radio')
    const group = preview.section('Radio group')
    const [apple, banana, cherry] = ['Apple', 'Banana', 'Cherry'].map(name => group.getByRole('radio', { name }))
    await apple.focus()
    await page.keyboard.press('ArrowDown')
    await expect(banana).toBeFocused()
    await expect(banana).toBeChecked()
    await expect(apple).not.toBeChecked()
    await page.keyboard.press('ArrowDown')
    await expect(cherry).toBeChecked()
    await page.keyboard.press('ArrowDown')
    await expect(apple, 'selection wraps to the first radio').toBeChecked()
    await page.keyboard.press('ArrowUp')
    await expect(cherry).toBeChecked()
    // Only the checked radio is a tab stop.
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    await expect(cherry).toBeFocused()

    const horizontal = preview.section('Horizontal')
    const medium = horizontal.getByRole('radio', { name: 'Medium' })
    await medium.focus()
    await page.keyboard.press('ArrowRight')
    await expect(horizontal.getByRole('radio', { name: 'Large' })).toBeChecked()
    await page.keyboard.press('ArrowLeft')
    await expect(medium).toBeChecked()
  })
})

/* ── Navigation & overlays ─────────────────────────────────────────── */

test.describe('Keyboard navigation composition', () => {
  test('tabs: automatic activation, wrap, Home/End and panel association', async ({ page }) => {
    const preview = await open(page, 'tabs')
    const scope = preview.section('Default')
    const tab = (name: string) => scope.getByRole('tab', { name })
    await expect(scope.getByRole('tablist')).toBeVisible()
    await expect(tab('Photos')).toHaveAttribute('aria-selected', 'true')
    await expect(scope.getByText('Photos content goes here.')).toBeVisible()

    await tab('Photos').focus()
    await page.keyboard.press('ArrowRight')
    await expect(tab('Music')).toBeFocused()
    await expect(tab('Music')).toHaveAttribute('aria-selected', 'true')
    await expect(tab('Photos')).not.toHaveAttribute('aria-selected', 'true')
    await expect(scope.getByText('Music content goes here.')).toBeVisible()
    await expect(scope.getByText('Photos content goes here.')).toBeHidden()

    await page.keyboard.press('End')
    await expect(tab('Videos')).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('ArrowRight')
    await expect(tab('Photos'), 'ArrowRight wraps').toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('ArrowLeft')
    await expect(tab('Videos'), 'ArrowLeft wraps').toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Home')
    await expect(tab('Photos')).toHaveAttribute('aria-selected', 'true')

    // Roving tabindex: only the selected tab is in the tab sequence.
    await expect(tab('Photos')).toHaveAttribute('tabindex', '0')
    await expect(tab('Music')).toHaveAttribute('tabindex', '-1')
    const panel = scope.getByRole('tabpanel')
    await expect(panel).toHaveCount(1)
    await expect(panel).toHaveAccessibleName('Photos')

    // The selection cursor follows the selected tab.
    const cursor = scope.locator('.tab-cursor')
    await page.keyboard.press('End')
    await expect.poll(async () => {
      const [c, t] = [await cursor.boundingBox(), await tab('Videos').boundingBox()]
      return c && t ? Math.abs(c.x - t.x) + Math.abs(c.width - t.width) : Infinity
    }).toBeLessThan(2)
  })

  test('tabs: disabled tab is skipped by arrows and ignores clicks', async ({ page }) => {
    const preview = await open(page, 'tabs')
    const scope = preview.section('Disabled tab')
    const active = scope.getByRole('tab', { name: 'Active' })
    const disabled = scope.getByRole('tab', { name: 'Disabled' })
    await expect(disabled).toHaveAttribute('aria-disabled', 'true')
    await active.focus()
    await page.keyboard.press('ArrowRight')
    await expect(scope.getByRole('tab', { name: 'Other' })).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('ArrowLeft')
    await expect(active).toHaveAttribute('aria-selected', 'true')
    await disabled.click({ force: true })
    await expect(disabled).not.toHaveAttribute('aria-selected', 'true')
  })

  test('chip close button is keyboard reachable and fires um-close for Enter and Space', async ({ page }) => {
    const preview = await open(page, 'chip')
    const chip = preview.section('Closeable').locator('um-chip')
    await chip.evaluate((node) => {
      (window as unknown as { __closes: number }).__closes = 0
      node.addEventListener('um-close', () => { (window as unknown as { __closes: number }).__closes++ })
    })
    const close = chip.getByRole('button', { name: 'Close' })
    await close.focus()
    await expect(close).toBeFocused()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Space')
    await expect.poll(() => page.evaluate(() => (window as unknown as { __closes: number }).__closes)).toBe(2)
    // Disabled chips do not expose an operable close.
    await expect(preview.section('Disabled').locator('.chip')).toHaveCSS('pointer-events', 'none')
  })

  test('modal: keyboard open moves focus inside, Tab stays trapped, Escape closes and restores focus', async ({ page }) => {
    const preview = await open(page, 'modal')
    const trigger = preview.preview.getByRole('button', { name: 'Default (md)' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Default Modal' })
    await expect(dialog).toBeVisible()
    await expect.poll(() => dialog.evaluate(node => node.contains(document.activeElement))).toBe(true)
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab')
      expect(await dialog.evaluate(node => node.contains(document.activeElement)), `focus trapped after Tab #${i + 1}`).toBe(true)
    }
    await page.keyboard.press('Shift+Tab')
    expect(await dialog.evaluate(node => node.contains(document.activeElement))).toBe(true)
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })
})

/* ── Theme composition ─────────────────────────────────────────────── */

test.describe('Theme composition', () => {
  test('light/dark switch updates composed surfaces without reload', async ({ page }) => {
    const preview = await open(page, 'card')
    const card = preview.section('With header/body/footer').locator('.card')
    await setTheme(page, 'light')
    await expect.poll(() => style(card, 'background-color')).toBe('rgb(255, 255, 255)') // TOK light content1 0 0% 100%
    const lightText = await style(card, 'color')
    await setTheme(page, 'dark')
    await expect.poll(() => style(card, 'background-color')).toBe('rgb(24, 24, 27)') // TOK dark content1 240 5.88% 10%
    expect(await style(card, 'color')).not.toBe(lightText)
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
    await setTheme(page, 'light')
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  })

  test('form controls repaint for each theme and keep primary constant', async ({ page }) => {
    const preview = await open(page, 'input')
    const flat = preview.section('Variants').locator('.input-field-wrapper').first()
    await setTheme(page, 'light')
    await expect.poll(() => style(flat, 'background-color')).toBe('rgb(244, 244, 245)') // TOK light default-100
    await setTheme(page, 'dark')
    await expect.poll(() => style(flat, 'background-color')).toBe('rgb(39, 39, 42)') // TOK dark default-100

    await page.goto('/#button')
    await page.waitForSelector('.preview__mount')
    const primary = page.locator('.preview__mount .showcase__section', { hasText: 'Colors - solid' }).locator('.btn[data-color="primary"]')
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme)
      await expect.poll(() => style(primary, 'background-color')).toBe('rgb(0, 111, 238)') // TOK primary 212.02 100% 46.67%
    }
  })
})

/* ── Mobile composition ────────────────────────────────────────────── */

test.describe('Mobile composition', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  for (const slug of ['button', 'input', 'checkbox', 'switch', 'chip', 'card', 'tabs', 'form', 'avatar']) {
    test(`${slug} demo fits a 390px viewport without horizontal overflow`, async ({ page }) => {
      const preview = await open(page, slug)
      await expect(preview.preview).toBeVisible()
      const overflow = await preview.preview.evaluate((node) => {
        const offenders: string[] = []
        const limit = node.getBoundingClientRect().right + 1
        for (const el of node.querySelectorAll<HTMLElement>('.showcase__section *')) {
          const r = el.getBoundingClientRect()
          if (r.width && r.right > limit && !el.closest('[data-scroll], .tabs-list, .table-wrapper')) offenders.push(`${el.tagName.toLowerCase()}.${el.className}`)
        }
        return { scroll: node.scrollWidth - node.clientWidth, offenders: offenders.slice(0, 5) }
      })
      expect(overflow.offenders, 'elements escaping the preview').toEqual([])
      expect(overflow.scroll).toBeLessThanOrEqual(1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    })
  }

  test('inputs stay full width and tappable at 390px', async ({ page }) => {
    const preview = await open(page, 'input')
    const host = preview.section('Variants').locator('um-input').first()
    const wrapper = host.locator('.input-field-wrapper')
    const [h, w] = [await host.boundingBox(), await wrapper.boundingBox()]
    expect(Math.abs(h!.width - w!.width)).toBeLessThanOrEqual(1)
    expect(w!.height).toBeGreaterThanOrEqual(40) // REF input.ts:160 md h-10
    await host.getByRole('textbox').tap()
    await expect(host.getByRole('textbox')).toBeFocused()
  })

  test('touch toggles switch and checkbox; tabs respond to taps', async ({ page }) => {
    let preview = await open(page, 'switch')
    const sw = preview.section('States').getByRole('switch', { name: 'Unchecked' })
    await preview.section('States').locator('.switch', { hasText: 'Unchecked' }).tap()
    await expect(sw).toBeChecked()

    preview = await open(page, 'checkbox')
    const cb = preview.section('States').getByRole('checkbox', { name: 'Unchecked' })
    await preview.section('States').locator('.checkbox', { hasText: 'Unchecked' }).tap()
    await expect(cb).toBeChecked()

    preview = await open(page, 'tabs')
    const scope = preview.section('Default')
    await scope.getByRole('tab', { name: 'Videos' }).tap()
    await expect(scope.getByRole('tab', { name: 'Videos' })).toHaveAttribute('aria-selected', 'true')
    await expect(scope.getByText('Videos content goes here.')).toBeVisible()
  })
})
