import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { SliderPage } from './pages/slider'

async function mountFixture(page: Page, markup: string) {
  await page.locator('.preview__mount').evaluate((mount, html) => {
    const host = document.createElement('div')
    host.id = 'slider-fixture'
    host.innerHTML = html
    mount.prepend(host)
  }, markup)
  return page.locator('#slider-fixture')
}

test.describe('Slider', () => {
  let slider: SliderPage

  test.beforeEach(async ({ page }) => {
    slider = new SliderPage(page)
    await slider.goto()
  })

  test('renders range slider', async () => {
    await expect(slider.sliderInput).toBeVisible()
    await expect(slider.sliderInput).toHaveAttribute('type', 'range')
  })

  test('slider has correct min/max attributes', async () => {
    await expect(slider.sliderInput).toHaveAttribute('min', '0')
    await expect(slider.sliderInput).toHaveAttribute('max', '100')
  })

  test('each visible label targets its own range input', async ({ page }) => {
    const labels = slider.preview.locator('um-slider .slider-label')
    const ids = await slider.preview.locator('um-slider .slider-input').evaluateAll(inputs => inputs.map(input => input.id))
    expect(new Set(ids).size).toBe(ids.length)
    await labels.nth(2).click()
    await expect(slider.preview.locator('um-slider .slider-input').nth(2)).toBeFocused()
    await expect(page.getByRole('slider', { name: 'secondary' })).toBeFocused()
  })

  test('keyboard steps update value, fill and display, and survive presentation changes', async () => {
    const host = slider.preview.locator('um-slider').first()
    await slider.sliderInput.focus()
    await slider.sliderInput.press('ArrowRight')
    await slider.sliderInput.press('ArrowRight')
    await expect(slider.sliderInput).toHaveValue('62')
    await expect(slider.sliderValue).toHaveText('62')
    await expect.poll(() => slider.sliderInput.evaluate(input => input.style.getPropertyValue('--slider-percent'))).toBe('62%')
    await host.evaluate(node => { node.setAttribute('color', 'danger'); node.setAttribute('label', 'Renamed') })
    await expect(slider.sliderInput).toHaveValue('62')
    await expect(slider.sliderInput).toBeFocused()
    await slider.sliderInput.press('End')
    await expect(slider.sliderValue).toHaveText('100')
  })

  test('native form reset restores the default value and fill; disabled sliders are skipped', async ({ page }) => {
    const fixture = await mountFixture(page, `<form><um-slider name="volume" value="25" show-value label="Volume"></um-slider></form>`)
    const input = fixture.locator('.slider-input')
    await input.focus()
    await input.press('PageUp')
    await expect(input).not.toHaveValue('25')
    await fixture.locator('form').evaluate((form: HTMLFormElement) => form.reset())
    await expect(input).toHaveValue('25')
    await expect(fixture.locator('.slider-value')).toHaveText('25')
    await expect.poll(() => input.evaluate(node => node.style.getPropertyValue('--slider-percent'))).toBe('25%')
    await fixture.locator('um-slider').evaluate(node => node.setAttribute('disabled', ''))
    await expect(input).toBeDisabled()
    expect(await fixture.locator('form').evaluate((form: HTMLFormElement) => new FormData(form).has('volume'))).toBe(false)
  })

  test('shrinking max re-sanitizes the live value in the browser', async ({ page }) => {
    const fixture = await mountFixture(page, `<um-slider value="80" show-value aria-label="Level"></um-slider>`)
    await fixture.locator('um-slider').evaluate(node => node.setAttribute('max', '50'))
    await expect(page.getByRole('slider', { name: 'Level' })).toHaveValue('50')
    await expect(fixture.locator('.slider-value')).toHaveText('50')
  })
})
