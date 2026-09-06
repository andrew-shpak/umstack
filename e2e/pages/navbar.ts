import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class NavbarPage extends ComponentPreview {
  readonly navbar = this.section('Default').locator('.navbar')
  readonly brand = this.section('Default').locator('.navbar-brand')
  readonly content = this.section('Default').locator('.navbar-content')
  readonly items = this.section('Default').locator('.navbar-item')

  constructor(page: Page) {
    super(page, 'navbar')
  }
}
