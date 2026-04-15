import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class RadioPage extends ComponentPreview {
  readonly radioGroup = this.preview.locator('um-radio-group[name="fruits"]')
  readonly firstRadio = this.radioGroup.locator('um-radio').nth(0).locator('.radio-input')
  readonly secondRadio = this.radioGroup.locator('um-radio').nth(1).locator('.radio-input')

  constructor(page: Page) {
    super(page, 'radio')
  }

  async selectOption(n: number) {
    await this.radioGroup.locator('um-radio').nth(n).locator('.radio-input').click()
  }
}
