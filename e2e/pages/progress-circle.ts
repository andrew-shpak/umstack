import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class ProgressCirclePage extends ComponentPreview {
  readonly circles = this.preview.locator('.progress-circle')
  readonly svg = this.preview.locator('.progress-circle-track')

  constructor(page: Page) {
    super(page, 'progress-circle')
  }
}
