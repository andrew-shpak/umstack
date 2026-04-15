import { test, expect } from '@playwright/test'
import { ProgressCirclePage } from './pages/progress-circle'

test.describe('ProgressCircle', () => {
  let progressCircle: ProgressCirclePage

  test.beforeEach(async ({ page }) => {
    progressCircle = new ProgressCirclePage(page)
    await progressCircle.goto()
  })

  test('renders with role="progressbar"', async () => {
    await expect(progressCircle.circles.first()).toHaveAttribute('role', 'progressbar')
  })

  test('SVG element present', async () => {
    const count = await progressCircle.svg.count()
    expect(count).toBeGreaterThan(0)
  })
})
