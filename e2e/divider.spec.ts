import { test, expect } from '@playwright/test'
import { DividerPage } from './pages/divider'

test.describe('Divider', () => {
  let divider: DividerPage

  test.beforeEach(async ({ page }) => {
    divider = new DividerPage(page)
    await divider.goto()
  })

  test('renders horizontal dividers', async () => {
    const count = await divider.dividers.count()
    expect(count).toBeGreaterThan(0)
  })

  test('vertical divider has data-orientation="vertical"', async () => {
    await expect(divider.verticalDivider).toHaveCount(1)
    await expect(divider.verticalDivider).toHaveAttribute('data-orientation', 'vertical')
  })
})
