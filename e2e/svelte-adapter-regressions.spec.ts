import { expect, test, type Page } from '@playwright/test'

const variants = ['modal', 'drawer', 'alert-dialog'] as const
type Kind = typeof variants[number]

async function openDialog(page: Page, kind: Kind) {
  await page.goto(`/#${kind}`)
  await page.getByRole('combobox', { name: 'Dialog framework' }).selectOption('Svelte')
  const fixture = page.locator('.dialog-framework-preview')
  const trigger = fixture.getByRole('button', { name: 'Open Svelte dialog' })
  const dialog = fixture.getByRole(kind === 'alert-dialog' ? 'alertdialog' : 'dialog', { name: 'Review draft with Svelte' })
  const result = fixture.getByLabel('Svelte dialog result')
  await trigger.click()
  await expect(dialog).toBeVisible()
  return { dialog, result, trigger }
}

for (const kind of variants) {
  test(`Svelte ${kind} validates dialog actions, reports the action once and restores focus`, async ({ page }) => {
    const { dialog, result, trigger } = await openDialog(page, kind)
    const cancel = dialog.getByRole('button', { name: 'Cancel draft review' })
    const save = dialog.getByRole('button', { name: 'Save draft' })
    const input = dialog.getByRole('textbox', { name: 'Comment' })

    await expect(dialog).toHaveAccessibleDescription(/Comment/)
    await expect(cancel).toBeFocused()
    await save.focus()
    await page.keyboard.press('Tab')
    const first = kind === 'alert-dialog' ? input : dialog.getByRole('button', { name: 'Close', exact: true })
    await expect(first).toBeFocused()
    await page.keyboard.press('Escape')
    if (kind === 'alert-dialog') {
      await expect(dialog).toBeVisible()
      await expect(result).toBeEmpty()
    } else {
      await expect(dialog).toBeHidden()
      await expect(trigger).toBeFocused()
      await expect(result).toHaveText('1: escape')
      await trigger.click()
    }

    await save.click()
    await expect(dialog).toBeVisible()
    await expect(input).toBeFocused()
    await input.fill('Keep the draft')
    await save.click()
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(result).toHaveText(`${kind === 'alert-dialog' ? 1 : 2}: action (saved)`)
  })
}

test('Svelte modal only dismisses when a click starts and ends on the backdrop', async ({ page }) => {
  const { dialog, result, trigger } = await openDialog(page, 'modal')
  await dialog.evaluate(node => { node.style.padding = '24px' })
  const bounds = (await dialog.boundingBox())!
  const inside = { x: bounds.x + 4, y: bounds.y + 4 }
  const outside = { x: bounds.x - 10, y: bounds.y + 4 }

  await page.mouse.click(inside.x, inside.y)
  await expect(dialog).toBeVisible()
  await page.mouse.move(inside.x, inside.y)
  await page.mouse.down()
  await page.mouse.move(outside.x, outside.y)
  await page.mouse.up()
  await expect(dialog).toBeVisible()
  await expect(result).toBeEmpty()

  await page.mouse.click(outside.x, outside.y)
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  await expect(result).toHaveText('1: backdrop')
})
