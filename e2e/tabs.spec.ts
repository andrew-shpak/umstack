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
})
