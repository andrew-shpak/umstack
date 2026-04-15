import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class TooltipPage extends ComponentPreview {
  readonly trigger = this.preview.locator('.tooltip-trigger').first()
  readonly tooltip = this.preview.locator('.tooltip').first()

  constructor(page: Page) {
    super(page, 'tooltip')
  }
}
