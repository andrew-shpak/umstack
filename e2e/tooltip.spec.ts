import { test, expect } from '@playwright/test'
import { TooltipPage } from './pages/tooltip'

test.describe('Tooltip', () => {
  let tooltip: TooltipPage

  test.beforeEach(async ({ page }) => {
    tooltip = new TooltipPage(page)
    await tooltip.goto()
  })

  test('renders tooltip elements', async () => {
    await expect(tooltip.section('Placements').locator('um-tooltip')).toHaveCount(4)
    await expect(tooltip.section('Default').locator('um-tooltip')).toHaveCount(1)
  })

  test('tooltips have content attribute', async () => {
    const first = tooltip.preview.locator('um-tooltip').first()
    await expect(first).toHaveAttribute('content', /tooltip/i)
  })

  test('opens on hover and focus, and closes on Escape', async ({ page }) => {
    const host = tooltip.section('Default').locator('um-tooltip')
    const button = host.locator('.tooltip-trigger .btn')
    const bubble = host.locator('.tooltip')
    await button.hover()
    await expect(bubble).toBeVisible()
    await expect(bubble).toHaveText('This is a tooltip')
    await page.keyboard.press('Escape')
    await expect(bubble).toBeHidden()
    await page.mouse.move(2, 2)

    await button.focus()
    await expect(bubble).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(bubble).toBeHidden()
  })

  test('keeps the focused trigger across attribute changes', async () => {
    const host = tooltip.section('Default').locator('um-tooltip')
    const button = host.locator('.tooltip-trigger .btn')
    await button.focus()
    await host.evaluate((el) => { el.setAttribute('color', 'primary'); el.setAttribute('content', 'Updated') })
    await expect(button).toBeFocused()
    await expect(host.locator('.tooltip')).toHaveAttribute('data-color', 'primary')
    await expect(host.locator('.tooltip-content')).toHaveText('Updated')
  })

  test('a pending delayed tooltip does not open after being disabled', async ({ page }) => {
    const host = tooltip.section('Delay').locator('um-tooltip')
    await host.locator('.tooltip-trigger .btn').hover()
    await host.evaluate((el) => el.setAttribute('is-disabled', ''))
    await page.waitForTimeout(700)
    await expect(host.locator('.tooltip')).toBeHidden()
  })

  test('disabled tooltip never shows', async ({ page }) => {
    const host = tooltip.section('Disabled').locator('um-tooltip')
    await host.locator('.tooltip-trigger .btn').hover()
    await page.waitForTimeout(200)
    await expect(host.locator('.tooltip')).toBeHidden()
  })
})
