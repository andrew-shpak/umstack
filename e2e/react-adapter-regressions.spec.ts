import { expect, test } from '@playwright/test'

for (const kind of ['modal', 'drawer', 'alert-dialog'] as const) {
  test(`React ${kind} validates the native form and honors the controlled close decision`, async ({ page }) => {
    await page.goto(`/#${kind}`)
    await page.getByRole('combobox', { name: 'Dialog framework' }).selectOption('React')
    const demo = page.locator('.dialog-framework-preview')
    const opener = demo.getByRole('button', { name: `Open React ${kind}` })
    const dialog = demo.getByRole(kind === 'alert-dialog' ? 'alertdialog' : 'dialog', { name: `React ${kind} confirmation` })

    await opener.click()
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAccessibleDescription(/Review the draft before saving/)
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()

    const comment = dialog.getByRole('textbox', { name: 'Comment' })
    const save = dialog.getByRole('button', { name: 'Save' })
    await save.click()
    await expect(comment).toBeFocused()
    await expect(demo.getByLabel('Close request')).toBeEmpty()

    await comment.fill('Keep this edit')
    const allowClose = dialog.getByRole('checkbox', { name: 'Allow closing' })
    await allowClose.uncheck()
    await save.click()
    await expect(dialog).toBeVisible()
    await expect(comment).toHaveValue('Keep this edit')
    await expect(demo.getByLabel('Close request')).toHaveText('Requested action: saved')
    await expect(demo.getByLabel('Close result')).toBeEmpty()

    await allowClose.check()
    await save.click()
    await expect(dialog).toBeHidden()
    await expect(demo.getByLabel('Close result')).toHaveText('Closed action: saved')
    await expect(opener).toBeFocused()
  })
}

test('React AlertDialog distinguishes interior padding from the backdrop and applies the current Escape policy', async ({ page }) => {
  await page.goto('/#alert-dialog')
  await page.getByRole('combobox', { name: 'Dialog framework' }).selectOption('React')
  const demo = page.locator('.dialog-framework-preview')
  const opener = demo.getByRole('button', { name: 'Open React alert-dialog' })
  const dialog = demo.getByRole('alertdialog', { name: 'React alert-dialog confirmation' })

  await opener.click()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeVisible()
  await expect(demo.getByLabel('Close request')).toBeEmpty()
  await dialog.getByRole('checkbox', { name: 'Allow backdrop and Escape dismissal' }).check()
  await dialog.evaluate(element => { element.style.padding = '20px' })
  const bounds = (await dialog.boundingBox())!
  const viewport = page.viewportSize()!
  expect(bounds.x + bounds.width / 2).toBeCloseTo(viewport.width / 2, 0)
  expect(bounds.y + bounds.height / 2).toBeCloseTo(viewport.height / 2, 0)
  await page.mouse.click(bounds.x + 6, bounds.y + 6)
  await expect(dialog).toBeVisible()
  await expect(demo.getByLabel('Close request')).toBeEmpty()

  await page.mouse.click(bounds.x - 6, bounds.y + 6)
  await expect(dialog).toBeHidden()
  await expect(demo.getByLabel('Close result')).toHaveText('Closed backdrop:')
  await expect(opener).toBeFocused()

  await opener.click()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(demo.getByLabel('Close result')).toHaveText('Closed escape:')
  await expect(opener).toBeFocused()
})
