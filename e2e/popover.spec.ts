import { test, expect } from '@playwright/test'
import { PopoverPage } from './pages/popover'

test.describe('Popover', () => {
  let popover: PopoverPage

  test.beforeEach(async ({ page }) => {
    popover = new PopoverPage(page)
    await popover.goto()
  })

  test('renders popover elements', async () => {
    const popovers = popover.preview.locator('um-popover')
    await expect(popovers).toHaveCount(2)
  })

  test('popover has placement attribute', async () => {
    const first = popover.preview.locator('um-popover').first()
    await expect(first).toHaveAttribute('placement', 'bottom')
  })
})
