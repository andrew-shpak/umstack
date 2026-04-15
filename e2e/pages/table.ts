import type { Page } from '@playwright/test'
import { ComponentPreview } from './component-preview'

export class TablePage extends ComponentPreview {
  readonly table = this.preview.locator('.table-root')
  readonly headers = this.preview.locator('th')
  readonly rows = this.preview.locator('tbody tr')
  readonly cells = this.preview.locator('td')

  constructor(page: Page) {
    super(page, 'table')
  }
}
