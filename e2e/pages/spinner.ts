import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class SpinnerPage extends ComponentPreview {
  readonly spinners = this.preview.locator('.spinner[role="status"]')
  readonly waveSpinner = this.preview.locator('.spinner[data-variant="wave"]')
  readonly dotsSpinner = this.preview.locator('.spinner[data-variant="dots"]')

  constructor(page: Page) {
    super(page, 'spinner')
  }
}
