import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

for (const kind of ['modal', 'drawer', 'alert-dialog'] as const) {
  test(`Solid ${kind} validates native dialog actions and restores opener focus`, async ({ page }) => {
    await page.goto(`/#${kind}`)
    await page.getByRole('combobox', { name: 'Dialog framework' }).selectOption('Solid')
    const preview = page.locator('.dialog-framework-preview')
    const trigger = preview.getByRole('button', { name: 'Open Solid dialog' })
    const dialog = preview.locator('dialog')
    const comment = dialog.getByRole('textbox', { name: 'Comment' })
    const cancel = dialog.getByRole('button', { name: 'Cancel', exact: true })
    const save = dialog.getByRole('button', { name: 'Save changes' })

    await trigger.click()
    await expect(dialog).toHaveAccessibleName('Review course changes')
    await expect(cancel).toBeFocused()
    await save.click()
    await expect(comment).toBeFocused()
    await expect(dialog).toBeVisible()

    await comment.fill('Keep the draft comment')
    await save.click()
    await expect(dialog).toBeHidden()
    await expect(dialog).toHaveJSProperty('returnValue', 'save')
    await expect(preview.locator('output')).toHaveText('Changes saved')
    await expect(trigger).toBeFocused()

    await trigger.click()
    await expect(comment).toHaveValue('Keep the draft comment')
    if (kind === 'alert-dialog') {
      await page.keyboard.press('Escape')
      await expect(dialog).toBeVisible()
    }
    await cancel.click()
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })
}

test('Solid Drawer distinguishes interior clicks and retains controlled ownership on dismissal', async ({ page }) => {
  await page.goto('/#drawer')
  await page.getByRole('combobox', { name: 'Dialog framework' }).selectOption('Solid')
  const preview = page.locator('.dialog-framework-preview')
  const trigger = preview.getByRole('button', { name: 'Open Solid dialog' })
  const dialog = preview.locator('dialog')
  const dismissal = preview.getByRole('checkbox', { name: 'Accept dismissal requests' })
  const result = preview.locator('output')

  await dismissal.uncheck()
  await trigger.click()
  await dialog.evaluate(element => { element.style.padding = '24px' })
  const bounds = (await dialog.boundingBox())!
  await page.mouse.click(bounds.x + 5, bounds.y + 5)
  await expect(result).toBeEmpty()
  await page.mouse.click(bounds.x - 10, bounds.y + 10)
  await expect(result).toHaveText('Dismissal declined')
  await expect(dialog).toBeVisible()

  await dialog.evaluate((element: HTMLDialogElement) => element.close())
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(dialog).toBeHidden()

  await dismissal.check()
  await trigger.click()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('Solid CopyButton writes the browser clipboard and announces success', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#copy-button')
  const adapter = page.getByRole('combobox', { name: 'Framework adapter', exact: true })
  await adapter.selectOption('Solid')
  const preview = page.locator('.showcase__section').filter({ has: adapter })
  const button = preview.getByRole('button', { name: 'Copy course link' })

  await button.click()
  await expect(preview.locator('.copy-button-status')).toHaveText('Copied')
  await expect(preview.locator('output')).toHaveText('Link copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://umsystem.example/courses')
})
