import { test, expect } from '@playwright/test'
import { AlertPage } from './pages/alert'

test.describe('Alert', () => {
  let alert: AlertPage

  test.beforeEach(async ({ page }) => {
    alert = new AlertPage(page)
    await alert.goto()
  })

  test('renders alerts with different variants', async () => {
    // Colors section has 6 alerts, Variants section has 3, Dismissible section has 1
    await expect(alert.alerts.first()).toBeVisible()
    await expect(alert.alerts).toHaveCount(10)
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
