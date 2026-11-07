import { test, expect } from '@playwright/test'
import { TabsPage } from './pages/tabs'

test.describe('Tabs', () => {
  let tabs: TabsPage

  test.beforeEach(async ({ page }) => {
    tabs = new TabsPage(page)
    await tabs.goto()
  })

  test('renders tab list with tabs', async () => {
    await expect(tabs.tabs).toHaveCount(3)
  })

  test('clicking a tab shows its panel', async () => {
    await tabs.selectTab(1)
    const musicPanel = tabs.preview
      .locator('.showcase__section', { hasText: 'Default' })
      .locator('.tab-panel[data-key="tab2"]')
    await expect(musicPanel).not.toHaveAttribute('data-hidden', 'true')
  })

  test('active tab has selected indicator', async () => {
    await expect(tabs.activeTab).toHaveAttribute('aria-selected', 'true')
    await expect(tabs.activeTab).toHaveAttribute('data-selected', 'true')
  })

  test('reveals panels authored as hidden and natively hides the inactive ones', async () => {
    const photos = tabs.tabPanels.filter({ hasText: 'Photos content' })
    const music = tabs.tabPanels.filter({ hasText: 'Music content' })
    await expect(photos).toBeVisible()
    await expect(music).toBeHidden()
    await tabs.selectTab(1)
    await expect(music).toBeVisible()
    await expect(photos).toBeHidden()
    await expect(photos).toHaveJSProperty('hidden', true)
    await expect(tabs.tabs.nth(1)).toHaveText('Music')
    await expect(tabs.tabs.nth(0)).toHaveText('Photos')
  })

  test('moves focus and selection with arrow keys, Home and End', async ({ page }) => {
    await tabs.tabs.nth(0).focus()
    await page.keyboard.press('ArrowRight')
    await expect(tabs.tabs.nth(1)).toBeFocused()
    await expect(tabs.tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
    await expect(tabs.tabPanels.filter({ hasText: 'Music content' })).toBeVisible()
    await page.keyboard.press('End')
    await expect(tabs.tabs.nth(2)).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(tabs.tabs.nth(0)).toBeFocused()
    await expect(tabs.tabs.nth(0)).toHaveAttribute('aria-selected', 'true')
    await expect(tabs.tabs.nth(0)).toHaveAttribute('tabindex', '0')
    await expect(tabs.tabs.nth(1)).toHaveAttribute('tabindex', '-1')
  })

  test('skips disabled tabs during keyboard navigation', async ({ page }) => {
    const list = tabs.section('Disabled tab').locator('[role="tablist"]')
    const items = list.locator('.tab')
    await expect(items.nth(1)).toBeDisabled()
    await items.nth(0).focus()
    await page.keyboard.press('ArrowRight')
    await expect(items.nth(2)).toBeFocused()
    await expect(items.nth(2)).toHaveAttribute('aria-selected', 'true')
    await expect(items.nth(1)).not.toHaveAttribute('aria-selected', 'true')
  })

  test('positions the cursor under the selected tab', async () => {
    const list = tabs.section('Variants').locator('um-tabs[variant="solid"] [role="tablist"]')
    const cursor = list.locator('.tab-cursor')
    await expect(cursor).toHaveCount(1)
    await list.locator('.tab').nth(1).click()
    await expect(cursor).toHaveAttribute('data-animated', 'true')
    await expect.poll(() => list.evaluate(node => {
      const tab = node.querySelectorAll<HTMLElement>('.tab')[1]
      const cursor = node.querySelector<HTMLElement>('.tab-cursor')!
      return cursor.style.left === `${tab.offsetLeft}px` && cursor.style.width === `${tab.offsetWidth}px`
    })).toBe(true)
  })
})
