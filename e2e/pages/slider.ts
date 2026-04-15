import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class SliderPage extends ComponentPreview {
  readonly sliderInput = this.preview.locator('.slider-input').first()
  readonly sliderValue = this.preview.locator('.slider-value').first()

  constructor(page: Page) {
    super(page, 'slider')
  }
}
