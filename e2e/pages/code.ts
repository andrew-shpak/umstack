import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class CodePage extends ComponentPreview {
  readonly codeElements = this.preview.locator('code.code')

  constructor(page: Page) {
    super(page, 'code')
  }
}
