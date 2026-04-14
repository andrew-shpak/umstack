import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class TogglePage extends ComponentPreview {
  readonly button = this.preview.locator('button')

  constructor(page: Page) {
    super(page, 'toggle')
  }

  async toggle() {
    await this.button.click()
  }
}
