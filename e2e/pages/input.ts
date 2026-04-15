import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class InputPage extends ComponentPreview {
  readonly borderedInput = this.preview.locator('um-input[variant="bordered"][label="bordered"]').locator('.input')
  readonly errorInput = this.preview.locator('um-input[error-message]')
  readonly disabledInput = this.preview.locator('um-input[disabled]').locator('.input')
  readonly clearButton = this.preview.locator('um-input[variant="bordered"][label="bordered"]').locator('.input-clear-btn')

  constructor(page: Page) {
    super(page, 'input')
  }

  async fillBordered(text: string) {
    await this.borderedInput.fill(text)
  }

  async clearInput() {
    await this.clearButton.click()
  }
}
