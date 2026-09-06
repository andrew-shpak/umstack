import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class CheckboxPage extends ComponentPreview {
  readonly defaultCheckbox = this.section('States').locator('um-checkbox[checked]:not([indeterminate]):not([disabled])').locator('.checkbox-input')
  readonly checkedCheckbox = this.section('States').locator('um-checkbox[checked]:not([indeterminate]):not([disabled])').locator('.checkbox-input')
  readonly indeterminateCheckbox = this.preview.locator('um-checkbox[indeterminate]').locator('.checkbox-input')
  readonly disabledCheckbox = this.preview.locator('um-checkbox[disabled]').locator('.checkbox-input')

  constructor(page: Page) {
    super(page, 'checkbox')
  }

  async toggleDefault() {
    await this.defaultCheckbox.click()
  }
}
