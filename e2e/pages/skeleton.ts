import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class SkeletonPage extends ComponentPreview {
  readonly skeletons = this.preview.locator('.skeleton')

  constructor(page: Page) {
    super(page, 'skeleton')
  }
}
