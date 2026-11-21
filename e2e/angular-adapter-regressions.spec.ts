import { expect, test, type Page } from '@playwright/test'

async function openAngularDialog(page: Page, kind: 'modal' | 'drawer' | 'alert-dialog') {
  await page.goto(`/#${kind}`)
  await page.getByRole('combobox', { name: 'Dialog framework' }).selectOption('Angular')
  const demo = page.locator('.dialog-framework-preview')
  const opener = demo.getByRole('button', { name: 'Open Angular dialog' })
  await opener.press('Enter')
  return { demo, opener }
}

test('Angular Modal validates dialog forms, preserves input, and restores focus', async ({ page }) => {
  const { demo, opener } = await openAngularDialog(page, 'modal')
  const dialog = demo.locator('dialog')
  const comment = dialog.getByRole('textbox', { name: 'Comment' })
  const save = dialog.getByRole('button', { name: 'Save course' })
  await expect(dialog).toHaveAccessibleName('Review course')
  await expect(comment).toBeFocused()
  await save.click()
  await expect(dialog).toHaveJSProperty('open', true)
  await expect(comment).toBeFocused()
  await comment.fill('Update course details')
  await save.click()
  await expect(dialog).toHaveJSProperty('open', false)
  await expect(dialog).toHaveJSProperty('returnValue', 'saved')
  await expect(demo.locator('output')).toHaveText('Dialog closed')
  await expect(opener).toBeFocused()

  await opener.press('Enter')
  await expect(comment).toHaveValue('Update course details')
  await expect(dialog).toHaveJSProperty('returnValue', '')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveJSProperty('open', false)
  await expect(opener).toBeFocused()
})

test('Angular Drawer closes on a genuine backdrop click', async ({ page }) => {
  const { demo, opener } = await openAngularDialog(page, 'drawer')
  const dialog = demo.locator('dialog')
  await expect(dialog).toHaveJSProperty('open', true)
  await expect(dialog).toHaveAccessibleName('Course settings')
  await dialog.getByRole('heading', { name: 'Course settings' }).click()
  await expect(dialog).toHaveJSProperty('open', true)
  await page.mouse.click(8, 320)
  await expect(dialog).toHaveJSProperty('open', false)
  await expect(opener).toBeFocused()
})

test('Angular AlertDialog keeps focus inside until the user chooses an action', async ({ page }) => {
  const { demo, opener } = await openAngularDialog(page, 'alert-dialog')
  const dialog = demo.locator('dialog')
  const cancel = dialog.getByRole('button', { name: 'Cancel' })
  await expect(demo.getByRole('alertdialog', { name: 'Confirm course changes' })).toBeVisible()
  await expect(cancel).toBeFocused()
  await page.keyboard.press('Escape')
  await page.mouse.click(8, 8)
  await expect(dialog).toHaveJSProperty('open', true)
  await cancel.click()
  await expect(dialog).toHaveJSProperty('returnValue', 'cancel')
  await expect(dialog).toHaveJSProperty('open', false)
  await expect(opener).toBeFocused()
})
