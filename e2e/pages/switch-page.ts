import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class SwitchPage extends ComponentPreview {
  readonly defaultSwitchWrapper = this.preview.locator('.showcase__section', { hasText: 'States' }).locator('um-switch:not([checked])')
  readonly defaultSwitch = this.defaultSwitchWrapper.locator('.switch-input')
  readonly checkedSwitch = this.preview.locator('.showcase__section', { hasText: 'States' }).locator('um-switch[checked]').locator('.switch-input')
  readonly disabledSwitch = this.preview.locator('.showcase__section', { hasText: 'Colors' }).locator('um-switch').first().locator('.switch-input')

  constructor(page: Page) {
    super(page, 'switch')
  }

  async toggleDefault() {
    await this.defaultSwitchWrapper.locator('.switch').click()
  }
}
