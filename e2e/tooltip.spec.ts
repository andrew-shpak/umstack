import { test, expect } from '@playwright/test'
import { TooltipPage } from './pages/tooltip'

test.describe('Tooltip', () => {
  let tooltip: TooltipPage

  test.beforeEach(async ({ page }) => {
    tooltip = new TooltipPage(page)
    await tooltip.goto()
  })

  test('renders trigger elements', async () => {
    await expect(tooltip.trigger).toBeVisible()
  })
})
