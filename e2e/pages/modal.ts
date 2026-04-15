import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class ModalPage extends ComponentPreview {
  readonly openButton = this.preview.locator('[data-modal="modal-default"]')
  readonly dialog = this.page.locator('dialog.modal').first()
  readonly closeButton = this.dialog.locator('.modal-close-btn')

  constructor(page: Page) {
    super(page, 'modal')
  }

  async open() {
    await this.openButton.click()
  }

  async close() {
    await this.closeButton.click()
  }
}
