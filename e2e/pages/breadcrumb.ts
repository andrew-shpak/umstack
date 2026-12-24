import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class BreadcrumbPage extends ComponentPreview {
  readonly nav = this.section('Default').locator('nav')
  readonly items = this.section('Default').locator('li')
  readonly links = this.section('Default').locator('nav a')
  readonly currentItem = this.section('Default').locator('[aria-current="page"]')

  constructor(page: Page) {
    super(page, 'breadcrumb')
  }
}
