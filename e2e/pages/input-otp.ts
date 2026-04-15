import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class InputOtpPage extends ComponentPreview {
  readonly container = this.preview.locator('.input-otp')
  readonly cells = this.preview.locator('.input-otp .input-otp-cell')

  constructor(page: Page) {
    super(page, 'input-otp')
  }
}
