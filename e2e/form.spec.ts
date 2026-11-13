import { expect, test } from '@playwright/test'
import { ComponentPreview } from './pages/component-preview.js'

test('validates, submits without navigating, and resets native fields', async ({ page }) => {
  const component = new ComponentPreview(page, 'form')
  await component.goto()
  const preview = component.section('Native validation')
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
