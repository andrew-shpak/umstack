import { test, expect } from '@playwright/test'
import { DropdownPage } from './pages/dropdown'

test.describe('Dropdown', () => {
  let dropdown: DropdownPage

  test.beforeEach(async ({ page }) => {
    dropdown = new DropdownPage(page)
    await dropdown.goto()
  })

  test('renders dropdown element', async () => {
    const dropdowns = dropdown.preview.locator('um-dropdown')
    await expect(dropdowns.first()).toBeAttached()
  })

  test('has dropdown items', async () => {
    await expect(dropdown.items).toHaveCount(4)
  })

  test('shows the authored label as trigger and opens the menu with focus on the first item', async () => {
    const host = dropdown.section('Default').locator('um-dropdown')
    const trigger = host.locator('.dropdown-trigger')
    const menu = host.locator('.dropdown')
    await expect(trigger).toHaveText('Menu')
    await expect(menu).not.toContainText('Menu')
    await trigger.click()
    await expect(menu).toBeVisible()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(menu.locator('.dropdown-item').first()).toBeFocused()
  })

  test('roves with arrow keys, skips disabled items, and Escape closes', async ({ page }) => {
    const host = dropdown.section('With disabled items').locator('um-dropdown')
    const trigger = host.locator('.dropdown-trigger')
    const items = host.locator('.dropdown-item')
    await trigger.click()
    await expect(items.nth(0)).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(items.nth(2)).toBeFocused()
    await page.keyboard.press('End')
    await expect(items.nth(3)).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(host.locator('.dropdown')).toBeHidden()
  })

  // Core CSS gives `.dropdown-trigger` `display: contents`, so a plain-label trigger
  // button has no box and Chromium refuses focus. Re-enable once core CSS fixes it.
  test.fixme('Escape returns focus to a plain-label trigger', async ({ page }) => {
    const host = dropdown.section('With disabled items').locator('um-dropdown')
    const trigger = host.locator('.dropdown-trigger')
    await trigger.focus()
    await expect(trigger).toBeFocused()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
  })

  test('choosing an item closes the menu; disabled items keep it open', async () => {
    const host = dropdown.section('With disabled items').locator('um-dropdown')
    const menu = host.locator('.dropdown')
    await host.locator('.dropdown-trigger').click()
    await host.locator('.dropdown-item').nth(1).click({ force: true })
    await expect(menu).toBeVisible()
    await host.locator('.dropdown-item').nth(0).click()
    await expect(menu).toBeHidden()
  })
})
