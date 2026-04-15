import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class ButtonPage extends ComponentPreview {
  readonly variants = this.preview.locator('.showcase__section', { hasText: 'Variants' }).locator('.btn')
  readonly solidPrimary = this.preview.locator('.btn[data-variant="solid"][data-color="primary"]').first()
  readonly loadingButton = this.preview.locator('.btn[data-loading="true"]')
  readonly disabledButton = this.preview.locator('.showcase__section', { hasText: 'States' }).locator('.btn:disabled:not([data-loading])')
  readonly buttonGroup = this.preview.locator('um-button-group')

  constructor(page: Page) {
    super(page, 'button')
  }
}
