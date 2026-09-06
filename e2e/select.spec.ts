import { test, expect } from '@playwright/test'
import { SelectPage } from './pages/select'

test.describe('Select', () => {
  let select: SelectPage

  test.beforeEach(async ({ page }) => {
    select = new SelectPage(page)
    await select.goto()
  })

  test('renders with placeholder', async () => {
    const placeholder = select.preview
      .locator('um-select[variant="bordered"][label="bordered"]')
      .locator('.select-placeholder')
    await expect(placeholder).toHaveText('bordered variant')
  })

  test('clicking opens listbox', async () => {
    await select.open()
    await expect(select.select).toHaveAttribute('aria-expanded', 'true')
  })

  test('selecting option closes listbox and shows value', async () => {
    await select.selectOption('Cherry')
    await expect(select.select).toHaveAttribute('aria-expanded', 'false')

    const value = select.preview
      .locator('um-select[variant="bordered"][label="bordered"]')
      .locator('.select-value')
    await expect(value).toHaveText('Cherry')
  })
})
