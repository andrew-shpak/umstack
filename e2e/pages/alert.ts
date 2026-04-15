import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class AlertPage extends ComponentPreview {
  readonly alerts = this.preview.locator('.alert[role="alert"]')
  readonly dismissibleAlert = this.preview.locator('.alert[data-dismissible="true"]')
  readonly dismissButton = this.dismissibleAlert.locator('.alert-close')

  constructor(page: Page) {
    super(page, 'alert')
  }

  async dismiss() {
    await this.dismissButton.click()
  }
}
