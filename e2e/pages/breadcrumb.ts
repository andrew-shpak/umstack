import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class BreadcrumbPage extends ComponentPreview {
  readonly nav = this.preview.locator('nav')
  readonly items = this.preview.locator('li')
  readonly links = this.preview.locator('a')
  readonly currentItem = this.preview.locator('[aria-current="page"]')

  constructor(page: Page) {
    super(page, 'breadcrumb')
  }
}
