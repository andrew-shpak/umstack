import { test, expect } from '@playwright/test'
import { ToggleButtonPage } from './pages/toggle-button'

test.describe('ToggleButton', () => {
  let toggleButton: ToggleButtonPage

  test.beforeEach(async ({ page }) => {
    toggleButton = new ToggleButtonPage(page)
    await toggleButton.goto()
  })

  test('renders toggle buttons', async () => {
    await expect(toggleButton.buttons.first()).toBeVisible()
  })

  test('selected toggle button has aria-pressed true', async () => {
    await expect(toggleButton.selectedButton.first()).toHaveAttribute('aria-pressed', 'true')
  })

  test('toggle button group renders', async () => {
    await expect(toggleButton.toggleGroup).toBeVisible()
  })
})
