import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class LinkPage extends ComponentPreview {
  readonly links = this.preview.locator('.link')
  readonly primaryLink = this.preview.locator('.link[data-color="primary"]').first()
  readonly disabledLink = this.preview.locator('.link[aria-disabled="true"]')

  constructor(page: Page) {
    super(page, 'link')
  }
}
