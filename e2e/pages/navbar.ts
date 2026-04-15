import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class NavbarPage extends ComponentPreview {
  readonly navbar = this.preview.locator('.navbar')
  readonly brand = this.preview.locator('.navbar-brand')
  readonly content = this.preview.locator('.navbar-content')
  readonly items = this.preview.locator('.navbar-item')

  constructor(page: Page) {
    super(page, 'navbar')
  }
}
