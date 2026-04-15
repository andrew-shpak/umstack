import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class DropdownPage extends ComponentPreview {
  readonly trigger = this.preview.locator('.dropdown-trigger').first()
  readonly dropdownItems = this.preview.locator('.dropdown-item')

  constructor(page: Page) {
    super(page, 'dropdown')
  }
}
