import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class KbdPage extends ComponentPreview {
  readonly kbdElements = this.preview.locator('kbd.kbd')

  constructor(page: Page) {
    super(page, 'kbd')
  }
}
