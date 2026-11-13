import { test, expect } from '@playwright/test'
import { SelectPage } from './pages/select'

test.describe('Select', () => {
  let select: SelectPage

  test.beforeEach(async ({ page }) => {
    select = new SelectPage(page)
    await select.goto()
  })

  test('renders the placeholder as the selected native option', async () => {
    await expect(select.select).toHaveValue('')
    await expect(select.select.locator('option:checked')).toHaveText('bordered variant')
  })

  test('exposes a labelled native select', async () => {
    await expect(select.select).toHaveAccessibleName('bordered')
    await expect(select.select).toBeEnabled()
  })

  test('selects an option through the native control', async () => {
    await select.selectOption('Cherry')
    await expect(select.select).toHaveValue('cherry')
    await expect(select.select.locator('option:checked')).toHaveText('Cherry')
  })
})
