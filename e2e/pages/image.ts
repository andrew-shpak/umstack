import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class ImagePage extends ComponentPreview {
  readonly imageFrame = this.preview.locator('.img-frame')
  readonly img = this.preview.locator('.img')

  constructor(page: Page) {
    super(page, 'image')
  }
}
