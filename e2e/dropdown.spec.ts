import { test, expect } from '@playwright/test'
import { DropdownPage } from './pages/dropdown'

test.describe('Dropdown', () => {
  let dropdown: DropdownPage

  test.beforeEach(async ({ page }) => {
    dropdown = new DropdownPage(page)
    await dropdown.goto()
  })

  test('renders dropdown element', async () => {
    const dropdowns = dropdown.preview.locator('um-dropdown')
    await expect(dropdowns.first()).toBeAttached()
  })

  test('has dropdown items', async () => {
    await expect(dropdown.items).toHaveCount(4)
  })
})
