import { expect, test } from '@playwright/test'
import { ComponentPreview } from './pages/component-preview'

for (const kind of ['modal', 'drawer', 'alert-dialog']) {
  test(`Remix ${kind} keeps a rejected keyboard submission editable`, async ({ page }) => {
    const preview = new ComponentPreview(page, kind)
    await preview.goto()

    const demo = preview.preview.locator(`[data-remix-dialog="${kind}"]`)
    const trigger = demo.getByRole('button', { name: `Open Remix ${kind}`, exact: true })
    const dialog = demo.locator(`#remix-${kind}`)
    const allowClose = dialog.getByRole('checkbox', { name: 'Allow closing', exact: true })
    const comment = dialog.getByRole('textbox', { name: 'Comment', exact: true })
    const status = demo.locator('output')

    await trigger.click()
    await allowClose.uncheck()
    await comment.fill('Keep my draft')
    await comment.press('Enter')
    await expect(status).toHaveText('Requests: 1; closed: 0. No close yet')
    await expect(dialog).toBeVisible()
    await expect(comment).toBeFocused()
    await expect(comment).toHaveValue('Keep my draft')

    await allowClose.check()
    await comment.press('Enter')
    await expect(dialog).toBeHidden()
    await expect(status).toHaveText('Requests: 2; closed: 1. Revision 0: action:saved')
    await expect(trigger).toBeFocused()
  })
}
