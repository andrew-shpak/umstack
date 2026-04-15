import { test, expect } from '@playwright/test'
import { ModalPage } from './pages/modal'

test.describe('Modal', () => {
  let modal: ModalPage

  test.beforeEach(async ({ page }) => {
    modal = new ModalPage(page)
    await modal.goto()
  })

  test('modal is hidden by default', async () => {
    await expect(modal.dialog).not.toHaveAttribute('open', '')
  })

  test('clicking trigger opens modal', async () => {
    await modal.open()
    await expect(modal.dialog).toHaveAttribute('open', '')
  })

  test('close button closes modal', async () => {
    await modal.open()
    await expect(modal.dialog).toHaveAttribute('open', '')

    await modal.close()
    await expect(modal.dialog).not.toHaveAttribute('open', '')
  })

  test('Escape key closes modal', async () => {
    await modal.open()
    await expect(modal.dialog).toHaveAttribute('open', '')

    await modal.page.keyboard.press('Escape')
    await expect(modal.dialog).not.toHaveAttribute('open', '')
  })
})
