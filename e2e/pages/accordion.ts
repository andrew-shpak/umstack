import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class AccordionPage extends ComponentPreview {
  readonly items = this.preview.locator('.showcase__section', { hasText: 'Default' }).locator('.accordion-item')
  readonly firstItem = this.items.nth(0)
  readonly firstContent = this.firstItem.locator('.accordion-content')

  constructor(page: Page) {
    super(page, 'accordion')
  }

  async toggleItem(index: number) {
    await this.items.nth(index).locator('.accordion-trigger').click()
  }
}
