import { expect, test } from '@playwright/test'

test('switching frameworks and navigating away disposes the previous dialog', async ({ page }) => {
  await page.goto('/#modal')
  const picker = page.getByRole('combobox', { name: 'Dialog framework' })
  const preview = page.locator('.dialog-framework-preview')

  await picker.selectOption('React')
  await expect(preview.getByRole('button', { name: 'Open React modal' })).toBeVisible()
  await picker.selectOption('Vue')
  await expect(preview.getByRole('button', { name: 'Open React modal' })).toHaveCount(0)
  await preview.getByRole('button', { name: 'Open Vue modal' }).click()
  await expect(preview.locator('dialog:modal')).toHaveCount(1)

  // A hash change can also originate outside the inert page, such as browser history.
  await page.evaluate(() => { location.hash = 'drawer' })
  await expect(page).toHaveURL(/#drawer$/)
  await expect(picker).toHaveValue('')
  await expect(page.locator('dialog:modal')).toHaveCount(0)
  await picker.selectOption('Vue')
  await expect(preview.getByRole('button', { name: 'Open Vue drawer' })).toBeVisible()
})
