import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class ProgressPage extends ComponentPreview {
  readonly progressBars = this.preview.locator('.progress[role="progressbar"]')
  readonly stripedProgress = this.preview.locator('.progress[data-striped]')
  readonly indeterminateProgress = this.preview.locator('.progress[data-indeterminate]')

  constructor(page: Page) {
    super(page, 'progress')
  }
}
