import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class SelectPage extends ComponentPreview {
  readonly select = this.preview.locator('um-select[variant="bordered"][label="bordered"]').locator('.select-field-wrapper')
  readonly listbox = this.preview.locator('um-select[variant="bordered"][label="bordered"]').locator('.select-listbox')
  readonly options = this.preview.locator('um-select[variant="bordered"][label="bordered"]').locator('.select-option')

  constructor(page: Page) {
    super(page, 'select')
  }

  async open() {
    await this.select.click()
  }

  async selectOption(text: string) {
    await this.open()
    await this.preview.locator('um-select[variant="bordered"][label="bordered"]').locator('.select-option', { hasText: text }).click()
  }
}
