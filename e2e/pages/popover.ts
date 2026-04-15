import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class PopoverPage extends ComponentPreview {
  readonly trigger = this.preview.locator('um-popover button[type="button"]').first()
  readonly popover = this.preview.locator('um-popover [popover]').first()

  constructor(page: Page) {
    super(page, 'popover')
  }
}
