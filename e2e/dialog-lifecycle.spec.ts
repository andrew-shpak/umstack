import { expect, test } from '@playwright/test'

for (const kind of ['modal', 'drawer', 'alert-dialog']) {
  test.describe(`${kind} native lifecycle`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/#modal')
      await page.evaluate(async kind => {
        await customElements.whenDefined(`um-${kind}`)
        const heading = `um-${kind}-${kind === 'alert-dialog' ? 'heading' : 'header'}`
        document.body.innerHTML = `<button id="trigger">Open confirmation</button><button id="outside">Outside</button>
          <output id="result"></output>
          <um-${kind} id="subject" disable-animation initial-focus="#cancel">
            <${heading} id="dialog-title" class="custom-title">Confirm changes</${heading}>
            <um-${kind}-body id="dialog-message">
              Save these changes?
              <form method="dialog">
                <label>Comment<input id="comment" name="comment" required></label>
                <button id="cancel" type="button" data-dialog-close="cancel">Cancel</button>
                <button value="confirmed">Confirm</button>
              </form>
            </um-${kind}-body>
          </um-${kind}>`
        const host = document.querySelector('#subject')!
        document.querySelector('#trigger')!.addEventListener('click', () => host.setAttribute('open', ''))
        host.addEventListener('um-close', event => {
          const { reason, returnValue } = (event as CustomEvent).detail
          document.querySelector('#result')!.textContent = `${reason}:${returnValue}`
        })
        // Provide measurable interior padding so it can be distinguished from the backdrop.
        host.querySelector('dialog')!.style.padding = '24px'
      }, kind)
    })

    test('retains content and focus during updates, validates forms and restores the trigger', async ({ page }) => {
      const dialog = page.locator('#subject > dialog')
      const trigger = page.getByRole('button', { name: 'Open confirmation' })
      await expect(dialog).toBeHidden()
      await expect(dialog).toHaveCSS('display', 'none')
      await trigger.click()
      await expect(dialog).toBeVisible()
      await expect(dialog).toHaveAccessibleName('Confirm changes')
      await expect(dialog).toHaveAccessibleDescription(/Save these changes/)
      await expect(page.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused()
      await page.getByRole('button', { name: 'Confirm', exact: true }).click()
      await expect(dialog).toBeVisible()
      await expect(page.getByRole('textbox', { name: 'Comment' })).toBeFocused()
      await page.getByRole('textbox', { name: 'Comment' }).fill('keep this edit')
      const input = await page.locator('#comment').elementHandle()
      await page.locator('#subject').evaluate(node => { node.setAttribute('size', 'lg'); node.setAttribute('hide-close-button', '') })
      expect(await input!.evaluate(node => node.isConnected && node === document.activeElement)).toBe(true)
      await expect(page.getByRole('textbox', { name: 'Comment' })).toHaveValue('keep this edit')
      await page.keyboard.press('Tab')
      await expect(page.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(page.getByRole('button', { name: 'Confirm', exact: true })).toBeFocused()
      await page.keyboard.press('Tab')
      // The shared focus loop wraps directly, without a stop in browser chrome.
      await expect(page.locator('#outside')).not.toBeFocused()
      await expect(page.getByRole('textbox', { name: 'Comment' })).toBeFocused()
      await page.locator('#outside').evaluate(node => node.focus())
      await expect(page.getByRole('textbox', { name: 'Comment' })).toBeFocused()
      await page.getByRole('button', { name: 'Confirm', exact: true }).click()
      await expect(dialog).toBeHidden()
      await expect(page.locator('#subject')).not.toHaveAttribute('open')
      await expect(page.locator('#result')).toHaveText('action:confirmed')
      await expect(trigger).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(page.locator('#outside')).toBeFocused()
      await trigger.click()
      await page.getByRole('button', { name: 'Cancel', exact: true }).click()
      await expect(page.locator('#result')).toHaveText('action:cancel')
      await expect(trigger).toBeFocused()
    })

    test('distinguishes interior padding from backdrop clicks and honors dismissal policy', async ({ page }) => {
      const dialog = page.locator('#subject > dialog')
      const trigger = page.getByRole('button', { name: 'Open confirmation' })
      await trigger.click()
      const bounds = (await dialog.boundingBox())!
      await page.mouse.click(bounds.x + 5, bounds.y + 5)
      await expect(dialog).toBeVisible()
      const outside = { x: bounds.x > 20 ? bounds.x - 10 : bounds.x + bounds.width + 10, y: bounds.y + 10 }
      await page.mouse.click(outside.x, outside.y)
      if (kind === 'alert-dialog') {
        await expect(dialog).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(dialog).toBeVisible()
        await page.locator('#subject').evaluate(node => node.setAttribute('dismissable', ''))
        await page.mouse.click(outside.x, outside.y)
      }
      await expect(dialog).toBeHidden()
      await expect(page.locator('#result')).toHaveText('backdrop:')
      await expect(trigger).toBeFocused()
      await trigger.click()
      await page.locator('#subject').evaluate(node => {
        node.setAttribute('keyboard-dismiss', '')
        node.addEventListener('um-open-change', event => event.preventDefault(), { once: true })
      })
      await page.keyboard.press('Escape')
      await expect(dialog).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(page.locator('#result')).toHaveText('escape:')
      await expect(trigger).toBeFocused()
    })
  })
}

test('an owner update before the native close event preserves the actual result', async ({ page }) => {
  await page.goto('/#modal')
  await page.evaluate(async () => {
    await customElements.whenDefined('um-modal')
    document.body.innerHTML = `<um-modal aria-label="Review draft" disable-animation open></um-modal>
      <output aria-label="Close result"></output>`
    const host = document.querySelector('um-modal')!
    host.addEventListener('um-close', event => {
      const { reason, returnValue } = (event as CustomEvent).detail
      document.querySelector('output')!.textContent = `${reason}:${returnValue}`
    })
    host.querySelector('dialog')!.close('saved')
    host.setAttribute('size', 'lg')
  })

  await expect(page.getByLabel('Close result')).toHaveText('native:saved')
  await expect(page.locator('um-modal')).not.toHaveAttribute('open')
  await expect(page.locator('um-modal > dialog')).toBeHidden()
})
