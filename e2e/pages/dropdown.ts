import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class DropdownPage extends ComponentPreview {
  readonly trigger = this.preview.locator('um-dropdown button[type="button"]').first()
  readonly items = this.preview.locator('um-dropdown').first().locator('um-dropdown-item')

  constructor(page: Page) {
    super(page, 'dropdown')
  }
}
