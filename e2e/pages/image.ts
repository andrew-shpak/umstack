import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview.js'

export class ImagePage extends ComponentPreview {
  readonly imageFrame = this.preview.locator('.img-frame')
  readonly img = this.preview.locator('.img')

  constructor(page: Page) {
    super(page, 'image')
  }

  override async goto() {
    // Container checks do not depend on the remote demo images finishing.
    await this.page.goto('/#image', { waitUntil: 'domcontentloaded' })
    await this.imageFrame.first().waitFor({ state: 'visible' })
  }
}
