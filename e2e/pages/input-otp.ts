import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class InputOtpPage extends ComponentPreview {
  readonly container = this.section('Length variants').locator('um-input-otp[length="6"]')
  readonly cells = this.container.locator('.input-otp-cell')

  constructor(page: Page) {
    super(page, 'input-otp')
  }
}
