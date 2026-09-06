import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class SwitchPage extends ComponentPreview {
  readonly defaultSwitchWrapper = this.section('States').locator('um-switch:not([checked]):not([disabled])')
  readonly defaultSwitch = this.defaultSwitchWrapper.locator('.switch-input')
  readonly checkedSwitch = this.section('States').locator('um-switch[checked]:not([disabled]):not([readonly])').locator('.switch-input')
  readonly disabledSwitch = this.preview.getByRole('switch', { name: 'Disabled on', exact: true })

  constructor(page: Page) {
    super(page, 'switch')
  }

  async toggleDefault() {
    await this.defaultSwitchWrapper.locator('.switch').click()
  }
}
