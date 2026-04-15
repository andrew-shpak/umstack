import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class CardPage extends ComponentPreview {
  readonly cards = this.preview.locator('.card')
  readonly cardHeader = this.preview.locator('.showcase__section', { hasText: 'With header/body/footer' }).locator('.card-header')
  readonly cardBody = this.preview.locator('.showcase__section', { hasText: 'With header/body/footer' }).locator('.card-body')
  readonly cardFooter = this.preview.locator('.showcase__section', { hasText: 'With header/body/footer' }).locator('.card-footer')

  constructor(page: Page) {
    super(page, 'card')
  }
}
