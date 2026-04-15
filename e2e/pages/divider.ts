import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class DividerPage extends ComponentPreview {
  readonly dividers = this.preview.locator('hr.divider')
  readonly verticalDivider = this.preview.locator('hr.divider[data-orientation="vertical"]')

  constructor(page: Page) {
    super(page, 'divider')
  }
}
