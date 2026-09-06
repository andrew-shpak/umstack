import { test, expect } from '@playwright/test'
import { TooltipPage } from './pages/tooltip'

test.describe('Tooltip', () => {
  let tooltip: TooltipPage

  test.beforeEach(async ({ page }) => {
    tooltip = new TooltipPage(page)
    await tooltip.goto()
  })

  test('renders tooltip elements', async () => {
    await expect(tooltip.section('Placements').locator('um-tooltip')).toHaveCount(4)
    await expect(tooltip.section('Default').locator('um-tooltip')).toHaveCount(1)
  })

  test('tooltips have content attribute', async () => {
    const first = tooltip.preview.locator('um-tooltip').first()
    await expect(first).toHaveAttribute('content', /tooltip/i)
  })
})
