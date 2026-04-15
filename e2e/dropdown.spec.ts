import { test, expect } from '@playwright/test'
import { DropdownPage } from './pages/dropdown'

test.describe('Dropdown', () => {
  let dropdown: DropdownPage

  test.beforeEach(async ({ page }) => {
    dropdown = new DropdownPage(page)
    await dropdown.goto()
  })

  test('renders trigger button', async () => {
    await expect(dropdown.trigger).toBeVisible()
  })

  test('has dropdown items', async () => {
    await expect(dropdown.dropdownItems).toHaveCount(4)
  })
})
