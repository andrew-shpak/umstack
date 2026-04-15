import { test, expect } from '@playwright/test'
import { BadgePage } from './pages/badge'

test.describe('Badge', () => {
  let badge: BadgePage

  test.beforeEach(async ({ page }) => {
    badge = new BadgePage(page)
    await badge.goto()
  })

  test('renders badges', async () => {
    const count = await badge.badges.count()
    expect(count).toBeGreaterThan(0)
  })

  test('dot mode visible', async () => {
    await expect(badge.dotBadge).toHaveCount(1)
  })
})
