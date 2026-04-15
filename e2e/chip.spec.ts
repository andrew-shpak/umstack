import { test, expect } from '@playwright/test'
import { ChipPage } from './pages/chip'

test.describe('Chip', () => {
  let chip: ChipPage

  test.beforeEach(async ({ page }) => {
    chip = new ChipPage(page)
    await chip.goto()
  })

  test('renders chips', async () => {
    const count = await chip.chips.count()
    expect(count).toBeGreaterThan(0)
  })

  test('closeable chip has close button', async () => {
    await expect(chip.closeableChip).toHaveCount(1)
    await expect(chip.closeButton).toHaveCount(1)
  })
})
