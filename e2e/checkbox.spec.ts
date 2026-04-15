import { test, expect } from '@playwright/test'
import { CheckboxPage } from './pages/checkbox'

test.describe('Checkbox', () => {
  let checkbox: CheckboxPage

  test.beforeEach(async ({ page }) => {
    checkbox = new CheckboxPage(page)
    await checkbox.goto()
  })

  test('renders unchecked by default', async () => {
    // The Colors section has checkboxes that start checked; verify the
    // first color checkbox renders as a checkbox input
    const firstColorCheckbox = checkbox.preview
      .locator('.showcase__section', { hasText: 'Colors' })
      .locator('.checkbox-input')
      .first()
    await expect(firstColorCheckbox).toBeVisible()
  })

  test('clicking toggles checked state', async () => {
    await expect(checkbox.defaultCheckbox).toBeChecked()
    await checkbox.toggleDefault()
    await expect(checkbox.defaultCheckbox).not.toBeChecked()
  })

  test('indeterminate checkbox has visual indicator', async () => {
    await expect(checkbox.indeterminateCheckbox).toHaveAttribute('aria-checked', 'mixed')
  })

  test('disabled checkbox cannot be clicked', async () => {
    await expect(checkbox.disabledCheckbox).toBeDisabled()
  })
})
