import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class CounterPage extends ComponentPreview {
  readonly count = this.preview.locator('span')
  readonly incrementButton = this.preview.locator('button', { hasText: '+' })
  readonly decrementButton = this.preview.locator('button', { hasText: '-' })

  constructor(page: Page) {
    super(page, 'counter')
  }

  async increment() {
    await this.incrementButton.click()
  }

  async decrement() {
    await this.decrementButton.click()
  }
}
