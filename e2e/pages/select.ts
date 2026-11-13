import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class SelectPage extends ComponentPreview {
  readonly select = this.preview.locator('um-select[variant="bordered"][label="bordered"] select')

  constructor(page: Page) {
    super(page, 'select')
  }

  async selectOption(text: string) {
    await this.select.selectOption({ label: text })
  }
}
