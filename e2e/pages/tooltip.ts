import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class TooltipPage extends ComponentPreview {
  readonly trigger = this.preview.locator('um-tooltip').first()
  readonly triggers = this.preview.locator('um-tooltip')

  constructor(page: Page) {
    super(page, 'tooltip')
  }
}
