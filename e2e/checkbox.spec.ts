import { test, expect } from '@playwright/test'
import { CheckboxPage } from './pages/checkbox'

test.describe('Checkbox', () => {
  let checkbox: CheckboxPage

  test.beforeEach(async ({ page }) => {
    checkbox = new CheckboxPage(page)
    await checkbox.goto()
  })

  test('renders unchecked by default', async () => {
    await expect(checkbox.section('States').getByRole('checkbox', { name: 'Unchecked', exact: true })).not.toBeChecked()
  })

  test('clicking toggles checked state', async () => {
    await expect(checkbox.defaultCheckbox).toBeChecked()
    await checkbox.toggleDefault()
    await expect(checkbox.defaultCheckbox).not.toBeChecked()
  })

  test('indeterminate checkbox keeps visual and accessible state consistent after a click', async () => {
    await expect(checkbox.indeterminateCheckbox).toHaveAttribute('aria-checked', 'mixed')
    await checkbox.indeterminateCheckbox.click()
    await expect(checkbox.indeterminateCheckbox).toHaveJSProperty('checked', true)
    await expect(checkbox.indeterminateCheckbox).toHaveJSProperty('indeterminate', true)
    await expect(checkbox.indeterminateCheckbox).toHaveAttribute('aria-checked', 'mixed')
  })

  test('disabled checkbox cannot be clicked', async () => {
    await expect(checkbox.disabledCheckbox).toBeDisabled()
  })
})
