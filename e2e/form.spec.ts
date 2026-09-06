import { expect, test } from '@playwright/test'

test('validates, submits without navigating, and resets native fields', async ({ page }) => {
  await page.goto('/#form')
  const preview = page.locator('.preview__mount')
  const input = preview.getByRole('textbox', { name: 'Email' })
  await preview.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(input).toBeFocused()
  await expect(preview.locator('output')).toBeEmpty()
  await input.fill('person@example.com')
  await preview.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(preview.locator('output')).toHaveText('Saved person@example.com')
  await expect(page).toHaveURL(/#form$/)
  await preview.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(input).toHaveValue('')
})
