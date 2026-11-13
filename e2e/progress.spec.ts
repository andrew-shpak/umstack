import { test, expect } from '@playwright/test'
import { ProgressPage } from './pages/progress'

test.describe('Progress', () => {
  let progress: ProgressPage

  test.beforeEach(async ({ page }) => {
    progress = new ProgressPage(page)
    await progress.goto()
  })

  test('renders native progress semantics', async () => {
    await expect(progress.progressBars.first()).toBeVisible()
    await expect(progress.progressBars.first().locator('progress')).toHaveAttribute('max', '100')
  })

  test('displays correct percentage', async () => {
    const firstProgress = progress.progressBars.first()
    await expect(firstProgress.locator('progress')).toHaveJSProperty('value', 25)
    const valueLabel = firstProgress.locator('.progress-value')
    await expect(valueLabel).toHaveText('25%')
  })

  test('indeterminate progress has data-indeterminate', async () => {
    await expect(progress.indeterminateProgress).toBeVisible()
    await expect(progress.indeterminateProgress).toHaveAttribute('data-indeterminate', '')
  })
})
