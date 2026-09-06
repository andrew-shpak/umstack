import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class ToggleButtonPage extends ComponentPreview {
  readonly buttons = this.preview.locator('.toggle-btn')
  readonly selectedButton = this.preview.locator('.toggle-btn[aria-pressed="true"]')
  readonly toggleGroup = this.section('Toggle button group').locator('.toggle-btn-group')

  constructor(page: Page) {
    super(page, 'toggle-button')
  }
}
