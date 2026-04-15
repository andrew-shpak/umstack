import { test, expect } from '@playwright/test'
import { SkeletonPage } from './pages/skeleton'

test.describe('Skeleton', () => {
  let skeleton: SkeletonPage

  test.beforeEach(async ({ page }) => {
    skeleton = new SkeletonPage(page)
    await skeleton.goto()
  })

  test('renders skeleton placeholders', async () => {
    const count = await skeleton.skeletons.count()
    expect(count).toBeGreaterThanOrEqual(3)
  })
})
