import { test, expect } from '@playwright/test'
import { SpinnerPage } from './pages/spinner'

test.describe('Spinner', () => {
  let spinner: SpinnerPage

  test.beforeEach(async ({ page }) => {
    spinner = new SpinnerPage(page)
    await spinner.goto()
  })

  test('renders spinner with role="status"', async () => {
    await expect(spinner.spinners.first()).toBeVisible()
    await expect(spinner.spinners.first()).toHaveAttribute('role', 'status')
  })

  test('wave variant has 3 bars', async () => {
    const bars = spinner.waveSpinner.locator('.spinner-wave-bar')
    await expect(bars).toHaveCount(3)
  })

  test('dots variant has 3 dots', async () => {
    const dots = spinner.dotsSpinner.locator('.spinner-dot')
    await expect(dots).toHaveCount(3)
  })
})
