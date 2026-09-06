import { test, expect } from '@playwright/test'
import { AlertPage } from './pages/alert'

test.describe('Alert', () => {
  let alert: AlertPage

  test.beforeEach(async ({ page }) => {
    alert = new AlertPage(page)
    await alert.goto()
  })

  test('renders alerts with different variants', async () => {
    // Verify every documented variant independently of other demo sections.
    await expect(alert.alerts.first()).toBeVisible()
    for (const variant of ['solid', 'bordered', 'flat', 'faded']) {
      await expect(alert.section('Variants').locator(`.alert[data-variant="${variant}"]`)).toBeVisible()
    }
  })

  test('dismissible alert has close button', async () => {
    await expect(alert.dismissButton).toBeVisible()
  })

  test('clicking dismiss removes alert', async () => {
    await expect(alert.dismissibleAlert).toBeVisible()
    await alert.dismiss()
    await expect(alert.dismissibleAlert).toHaveAttribute('data-dismissed', 'true')
  })
})
