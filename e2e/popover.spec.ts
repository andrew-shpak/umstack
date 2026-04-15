import { test, expect } from '@playwright/test'
import { PopoverPage } from './pages/popover'

test.describe('Popover', () => {
  let popover: PopoverPage

  test.beforeEach(async ({ page }) => {
    popover = new PopoverPage(page)
    await popover.goto()
  })

  test('renders trigger button', async () => {
    await expect(popover.trigger).toBeVisible()
  })

  test('popover content exists', async () => {
    await expect(popover.popover).toBeAttached()
  })
})
