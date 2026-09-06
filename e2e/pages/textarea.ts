import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class TextareaPage extends ComponentPreview {
  readonly textareas = this.section('Variants').locator('.textarea-wrapper')
  readonly borderedTextarea = this.preview.locator('um-textarea[variant="bordered"][label="bordered"]').locator('.textarea')
  readonly disabledTextarea = this.preview.locator('um-textarea[disabled]').locator('.textarea')

  constructor(page: Page) {
    super(page, 'textarea')
  }

  async fillBordered(text: string) {
    await this.borderedTextarea.fill(text)
  }
}
