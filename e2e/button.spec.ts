import { test, expect } from '@playwright/test'
import { ButtonPage } from './pages/button'

test.describe('Button', () => {
  let button: ButtonPage

  test.beforeEach(async ({ page }) => {
    button = new ButtonPage(page)
    await button.goto()
  })

  test('renders all 7 variant buttons', async () => {
    await expect(button.variants).toHaveCount(7)
  })

  test('renders solid buttons in all 6 colors', async () => {
    const solidColors = button.preview
      .locator('.showcase__section', { hasText: 'Colors - solid' })
      .locator('.btn[data-variant="solid"]')
    await expect(solidColors).toHaveCount(6)
  })

  test('renders loading button with aria-busy', async () => {
    await expect(button.loadingButton).toHaveAttribute('aria-busy', 'true')
  })

  test('renders disabled button', async () => {
    await expect(button.disabledButton).toBeDisabled()
  })

  test('button group renders 3 buttons', async () => {
    const groupButtons = button.buttonGroup.locator('um-button')
    await expect(groupButtons).toHaveCount(3)
  })
})
