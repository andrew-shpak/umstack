import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class ChipPage extends ComponentPreview {
  readonly chips = this.preview.locator('.chip')
  readonly closeableChip = this.preview.locator('.chip[data-closeable]')
  readonly closeButton = this.preview.locator('.chip-close')

  constructor(page: Page) {
    super(page, 'chip')
  }
}
