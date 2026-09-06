import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class ButtonPage extends ComponentPreview {
  readonly variants = this.section('Variants').locator('.btn')
  readonly solidPrimary = this.preview.locator('.btn[data-variant="solid"][data-color="primary"]').first()
  readonly loadingButton = this.preview.getByRole('button', { name: 'Saving...', exact: true })
  readonly disabledButton = this.section('States').locator('.btn:disabled:not([data-loading])')
  readonly buttonGroup = this.preview.locator('um-button-group')

  constructor(page: Page) {
    super(page, 'button')
  }
}
