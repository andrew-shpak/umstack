import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class SwitchPage extends ComponentPreview {
  readonly defaultSwitch = this.preview.locator('.showcase__section', { hasText: 'States' }).locator('um-switch:not([checked])').locator('.switch-input')
  readonly checkedSwitch = this.preview.locator('.showcase__section', { hasText: 'States' }).locator('um-switch[checked]').locator('.switch-input')
  readonly disabledSwitch = this.preview.locator('.showcase__section', { hasText: 'Colors' }).locator('um-switch').first().locator('.switch-input')

  constructor(page: Page) {
    super(page, 'switch')
  }

  async toggleDefault() {
    await this.defaultSwitch.click()
  }
}
