import { test, expect } from '@playwright/test'
import { PopoverPage } from './pages/popover'

test.describe('Popover', () => {
  let popover: PopoverPage

  test.beforeEach(async ({ page }) => {
    popover = new PopoverPage(page)
    await popover.goto()
  })

  test('renders popover elements', async () => {
    const popovers = popover.section('Placements').locator('um-popover')
    await expect(popovers).toHaveCount(4)
  })

  test('popover has placement attribute', async () => {
    const first = popover.section('Placements').locator('um-popover').first()
    await expect(first).toHaveAttribute('placement', 'top')
  })

  test('keeps the authored button as the visible trigger and opens content natively', async ({ page }) => {
    const host = popover.section('Placements').locator('um-popover').first()
    const trigger = host.locator('.popover-trigger .btn')
    const panel = host.locator('.popover')
    await expect(trigger).toBeVisible()
    await expect(trigger).toHaveText('top')
    await expect(panel.locator('.btn')).toHaveCount(0)
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await trigger.click()
    await expect(panel).toBeVisible()
    await expect(panel).toContainText('Popover placed on the top')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')

    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  test('closes on outside click and reopens from the same trigger', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const host = popover.section('Placements').locator('um-popover').nth(1)
    const trigger = host.locator('.popover-trigger .btn')
    const panel = host.locator('.popover')
    await trigger.click()
    await expect(panel).toBeVisible()
    const anchor = (await trigger.boundingBox())!
    const popup = (await panel.boundingBox())!
    expect(popup.y).toBeGreaterThanOrEqual(anchor.y + anchor.height)
    expect(popup.width).toBeGreaterThan(anchor.width)
    await trigger.click()
    await expect(panel).toBeHidden()
    await trigger.click()
    await expect(panel).toBeVisible()
    await page.mouse.click(2, 2)
    await expect(panel).toBeHidden()
  })

  test('attribute changes keep authored trigger and content', async () => {
    const host = popover.section('Placements').locator('um-popover').first()
    await host.evaluate((el) => { el.setAttribute('placement', 'bottom'); el.setAttribute('show-arrow', '') })
    await expect(host.locator('.popover-trigger .btn')).toHaveText('top')
    await expect(host.locator('.popover')).toHaveAttribute('data-placement', 'bottom')
    await expect(host.locator('.popover')).toContainText('Popover placed on the top')
    await expect(host.locator('.popover > .popover-arrow')).toHaveCount(1)
  })
})
