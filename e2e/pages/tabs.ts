import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class TabsPage extends ComponentPreview {
  readonly tabList = this.preview.locator('.showcase__section', { hasText: 'Default' }).locator('[role="tablist"]')
  readonly tabs = this.tabList.locator('.tab')
  readonly activeTab = this.tabList.locator('.tab[data-selected="true"]')
  readonly tabPanels = this.preview.locator('.showcase__section', { hasText: 'Default' }).locator('.tab-panel')

  constructor(page: Page) {
    super(page, 'tabs')
  }

  async selectTab(index: number) {
    await this.tabs.nth(index).click()
  }
}
