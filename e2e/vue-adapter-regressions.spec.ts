import { expect, test } from '@playwright/test'

for (const kind of ['modal', 'drawer', 'alert-dialog'] as const) {
  test(`Vue ${kind} preserves model ownership, dialog form validation, and opener focus`, async ({ page }) => {
    await page.goto(`/#${kind}`)
    await page.getByRole('combobox', { name: 'Dialog framework' }).selectOption('Vue')
    const demo = page.locator('.dialog-framework-preview')
    const trigger = demo.getByRole('button', { name: `Open Vue ${kind}` })
    const dialog = demo.getByRole(kind === 'alert-dialog' ? 'alertdialog' : 'dialog', {
      name: `Vue ${kind} confirmation`,
    })

    await trigger.click()
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused()
    await dialog.getByRole('checkbox', { name: 'Allow closing' }).uncheck()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeVisible()

    const comment = dialog.getByRole('textbox', { name: 'Comment' })
    await comment.fill('Keep this draft')
    await dialog.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Close with native API' }).click()
    await expect(demo.locator('output')).toHaveText('native-result')
    await expect(dialog).toBeVisible()
    await expect(comment).toHaveValue('Keep this draft')

    await dialog.getByRole('checkbox', { name: 'Allow closing' }).check()
    await comment.clear()
    await dialog.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(dialog).toBeVisible()
    await expect(comment).toBeFocused()
    await comment.fill('Save this draft')
    await dialog.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(dialog).toBeHidden()
    await expect(demo.locator('output')).toHaveText('saved')
    await expect(trigger).toBeFocused()
  })
}

test('Vue Modal distinguishes interior clicks and drags from a backdrop click', async ({ page }) => {
  await page.goto('/#modal')
  await page.getByRole('combobox', { name: 'Dialog framework' }).selectOption('Vue')
  const demo = page.locator('.dialog-framework-preview')
  const trigger = demo.getByRole('button', { name: 'Open Vue modal' })
  const dialog = demo.getByRole('dialog', { name: 'Vue modal confirmation' })
  await trigger.click()
  await expect(dialog).toBeVisible()

  const bounds = (await dialog.boundingBox())!
  const interior = { x: bounds.x + bounds.width / 2, y: bounds.y + 3 }
  const backdrop = { x: 5, y: 5 }
  await page.mouse.click(interior.x, interior.y)
  await expect(dialog).toBeVisible()
  await page.mouse.move(interior.x, interior.y)
  await page.mouse.down()
  await page.mouse.move(backdrop.x, backdrop.y)
  await page.mouse.up()
  await expect(dialog).toBeVisible()

  await page.mouse.click(backdrop.x, backdrop.y)
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})
