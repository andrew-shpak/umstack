import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class ModalPage extends ComponentPreview {
  readonly openButton = this.preview.locator('[data-modal="modal-default"]')
  readonly modalElement = this.preview.locator('um-modal#modal-default')
  readonly dialog = this.modalElement.locator('dialog.modal')
  readonly closeButton = this.dialog.locator('.modal-close-btn')

  constructor(page: Page) {
    super(page, 'modal')
  }

  async open() {
    await this.openButton.dispatchEvent('click')
  }

  async close() {
    await this.closeButton.dispatchEvent('click')
  }
}
