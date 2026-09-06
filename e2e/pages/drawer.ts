import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class DrawerPage extends ComponentPreview {
  readonly trigger = this.preview.locator('[data-drawer="drawer-right"]')
  readonly dialog = this.preview.locator('um-drawer#drawer-right > dialog.drawer')
  readonly closeButton = this.dialog.locator('.drawer-close')

  constructor(page: Page) {
    super(page, 'drawer')
  }

  async open() {
    await this.trigger.click()
  }

  async close() {
    await this.closeButton.click()
  }
}
