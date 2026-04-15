import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class NumberInputPage extends ComponentPreview {
  readonly inputs = this.preview.locator('.number-input-wrapper')
  readonly incrementBtn = this.preview.locator('.number-input-stepper').first()
  readonly decrementBtn = this.preview.locator('.number-input-stepper').nth(1)

  constructor(page: Page) {
    super(page, 'number-input')
  }
}
