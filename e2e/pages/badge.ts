import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class BadgePage extends ComponentPreview {
  readonly badges = this.preview.locator('.badge')
  readonly dotBadge = this.preview.locator('.badge[data-dot]')

  constructor(page: Page) {
    super(page, 'badge')
  }
}
